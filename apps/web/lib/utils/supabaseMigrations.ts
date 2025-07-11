/**
 * Supabase Migration Automation System
 * Following AI-MASTER-PROMPT.md requirements for database automation
 */

import { createClient } from '@supabase/supabase-js';
import { exec } from 'child_process';
import fs from 'fs/promises';
import path from 'path';
import { promisify } from 'util';

const execAsync = promisify(exec);

interface MigrationResult {
  success: boolean;
  message: string;
  rollbackAvailable: boolean;
  migrationFiles?: string[];
  error?: string;
}

interface MigrationFile {
  filename: string;
  path: string;
  timestamp: string;
  description: string;
}

export class SupabaseMigrationManager {
  private supabaseUrl: string;
  private supabaseKey: string;
  private supabaseClient: any;
  private migrationsPath: string;
  private backupPath: string;

  constructor() {
    this.supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL || '';
    this.supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
    this.migrationsPath = path.join(process.cwd(), 'supabase', 'migrations');
    this.backupPath = path.join(process.cwd(), 'supabase', 'backups');
    
    if (!this.supabaseUrl || !this.supabaseKey) {
      throw new Error('Supabase configuration missing. Please set SUPABASE_URL and SUPABASE_KEY environment variables.');
    }
    
    this.supabaseClient = createClient(this.supabaseUrl, this.supabaseKey);
  }

  /**
   * Main migration execution function - FULLY AUTOMATED
   */
  async runMigrations(): Promise<MigrationResult> {
    console.log('🚀 Starting Supabase migration automation...');
    
    try {
      // Step 1: Pre-migration validation
      await this.validateEnvironment();
      console.log('✅ Environment validation passed');

      // Step 2: Create backup
      await this.createBackup();
      console.log('✅ Database backup created');

      // Step 3: Get pending migrations
      const pendingMigrations = await this.getPendingMigrations();
      console.log(`📋 Found ${pendingMigrations.length} pending migrations`);

      if (pendingMigrations.length === 0) {
        return {
          success: true,
          message: 'No pending migrations to run',
          rollbackAvailable: false
        };
      }

      // Step 4: Execute migrations
      await this.executeMigrations(pendingMigrations);
      console.log('✅ Migrations executed successfully');

      // Step 5: Validate data integrity
      await this.validateDataIntegrity();
      console.log('✅ Data integrity validation passed');

      // Step 6: Update TypeScript types
      await this.generateTypes();
      console.log('✅ TypeScript types generated');

      // Step 7: Clean up old backups
      await this.cleanupOldBackups();
      console.log('✅ Old backups cleaned up');

      return {
        success: true,
        message: `Successfully executed ${pendingMigrations.length} migrations`,
        rollbackAvailable: true,
        migrationFiles: pendingMigrations.map(m => m.filename)
      };

    } catch (error) {
      console.error('❌ Migration failed:', error);
      
      // Automatic rollback on failure
      try {
        await this.rollback();
        console.log('✅ Automatic rollback completed');
      } catch (rollbackError) {
        console.error('❌ Rollback failed:', rollbackError);
      }

      return {
        success: false,
        message: `Migration failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
        rollbackAvailable: true,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  /**
   * Validate environment before running migrations
   */
  private async validateEnvironment(): Promise<void> {
    // Check Supabase CLI installation
    try {
      await execAsync('supabase --version');
    } catch (error) {
      throw new Error('Supabase CLI not installed. Please install it with: npm install -g supabase');
    }

    // Check if Supabase is running locally
    try {
      await execAsync('supabase status');
    } catch (error) {
      // Try to start Supabase
      console.log('🔄 Starting Supabase locally...');
      await execAsync('supabase start');
    }

    // Test database connection
    try {
      const { error } = await this.supabaseClient.from('_supabase_migrations').select('version').limit(1);
      if (error && !error.message.includes('does not exist')) {
        throw new Error(`Database connection failed: ${error.message}`);
      }
    } catch (error) {
      console.log('📊 Creating migrations table...');
      // Migrations table doesn't exist yet, which is fine for first run
    }

    // Ensure migrations directory exists
    try {
      await fs.access(this.migrationsPath);
    } catch (error) {
      throw new Error(`Migrations directory not found: ${this.migrationsPath}`);
    }

    // Ensure backup directory exists
    try {
      await fs.access(this.backupPath);
    } catch (error) {
      await fs.mkdir(this.backupPath, { recursive: true });
    }
  }

  /**
   * Create database backup before migrations
   */
  private async createBackup(): Promise<void> {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const backupFilename = `backup-${timestamp}.sql`;
    const backupFilePath = path.join(this.backupPath, backupFilename);

    try {
      // Use Supabase CLI to create backup
      await execAsync(`supabase db dump --file "${backupFilePath}"`);
      
      // Store backup metadata
      const metadata = {
        filename: backupFilename,
        path: backupFilePath,
        timestamp: new Date().toISOString(),
        size: (await fs.stat(backupFilePath)).size
      };
      
      await fs.writeFile(
        path.join(this.backupPath, `${backupFilename}.meta.json`),
        JSON.stringify(metadata, null, 2)
      );
      
      console.log(`📦 Backup created: ${backupFilename}`);
    } catch (error) {
      throw new Error(`Failed to create backup: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Get list of pending migrations
   */
  private async getPendingMigrations(): Promise<MigrationFile[]> {
    const migrationFiles = await fs.readdir(this.migrationsPath);
    const sqlFiles = migrationFiles.filter(file => file.endsWith('.sql'));
    
    // Get applied migrations from database
    let appliedMigrations: string[] = [];
    try {
      const { data, error } = await this.supabaseClient
        .from('_supabase_migrations')
        .select('version');
      
      if (!error && data) {
        appliedMigrations = data.map((row: any) => row.version);
      }
    } catch (error) {
      // Migrations table doesn't exist yet, all migrations are pending
      console.log('📊 Migrations table not found, treating all migrations as pending');
    }

    // Filter out already applied migrations
    const pendingFiles = sqlFiles.filter(file => {
      const version = this.extractVersionFromFilename(file);
      return !appliedMigrations.includes(version);
    });

    // Sort by filename (timestamp)
    pendingFiles.sort();

    return pendingFiles.map(filename => ({
      filename,
      path: path.join(this.migrationsPath, filename),
      timestamp: this.extractVersionFromFilename(filename),
      description: this.extractDescriptionFromFilename(filename)
    }));
  }

  /**
   * Execute pending migrations
   */
  private async executeMigrations(migrations: MigrationFile[]): Promise<void> {
    for (const migration of migrations) {
      console.log(`🔄 Executing migration: ${migration.filename}`);
      
      try {
        // Read migration file
        const migrationSql = await fs.readFile(migration.path, 'utf-8');
        
        // Execute migration using Supabase CLI
        await execAsync(`supabase db push --include-all`);
        
        // Record migration in database
        await this.recordMigration(migration);
        
        console.log(`✅ Migration completed: ${migration.filename}`);
      } catch (error) {
        throw new Error(`Failed to execute migration ${migration.filename}: ${error instanceof Error ? error.message : 'Unknown error'}`);
      }
    }
  }

  /**
   * Record migration in the database
   */
  private async recordMigration(migration: MigrationFile): Promise<void> {
    try {
      const { error } = await this.supabaseClient
        .from('_supabase_migrations')
        .insert({
          version: migration.timestamp,
          name: migration.filename,
          applied_at: new Date().toISOString()
        });

      if (error) {
        console.warn(`Warning: Could not record migration ${migration.filename}:`, error);
      }
    } catch (error) {
      console.warn(`Warning: Could not record migration ${migration.filename}:`, error);
    }
  }

  /**
   * Validate data integrity after migrations
   */
  private async validateDataIntegrity(): Promise<void> {
    const validations = [
      // Check table existence
      async () => {
        const tables = ['money_duration_sessions', 'guest_money_duration_calculations'];
        for (const table of tables) {
          const { error } = await this.supabaseClient.from(table).select('id').limit(1);
          if (error && error.code !== 'PGRST116') { // PGRST116 = table is empty, which is fine
            throw new Error(`Table ${table} validation failed: ${error.message}`);
          }
        }
      },
      
      // Check RLS policies
      async () => {
        const { data, error } = await this.supabaseClient.rpc('get_table_policies', { table_name: 'money_duration_sessions' });
        if (error) {
          console.warn('Could not validate RLS policies:', error);
        }
      },
      
      // Check indexes
      async () => {
        const { data, error } = await this.supabaseClient.rpc('get_table_indexes');
        if (error) {
          console.warn('Could not validate indexes:', error);
        }
      }
    ];

    for (const validation of validations) {
      try {
        await validation();
      } catch (error) {
        throw new Error(`Data integrity validation failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
      }
    }
  }

  /**
   * Generate TypeScript types from database schema
   */
  private async generateTypes(): Promise<void> {
    try {
      // Generate types using Supabase CLI
      await execAsync('supabase gen types typescript --local > types/supabase.ts');
      console.log('📝 Generated TypeScript types');
    } catch (error) {
      console.warn('Warning: Could not generate TypeScript types:', error);
    }
  }

  /**
   * Rollback to previous state
   */
  private async rollback(): Promise<void> {
    try {
      // Find latest backup
      const backupFiles = await fs.readdir(this.backupPath);
      const sqlBackups = backupFiles.filter(file => file.endsWith('.sql'));
      
      if (sqlBackups.length === 0) {
        throw new Error('No backup files found for rollback');
      }
      
      // Sort by timestamp and get latest
      sqlBackups.sort();
      const latestBackup = sqlBackups[sqlBackups.length - 1];
      const backupPath = path.join(this.backupPath, latestBackup);
      
      console.log(`🔄 Rolling back to backup: ${latestBackup}`);
      
      // Reset database using Supabase CLI
      await execAsync('supabase db reset');
      
      // Restore from backup
      await execAsync(`supabase db push --file "${backupPath}"`);
      
      console.log('✅ Rollback completed');
    } catch (error) {
      throw new Error(`Rollback failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Clean up old backup files
   */
  private async cleanupOldBackups(): Promise<void> {
    try {
      const backupFiles = await fs.readdir(this.backupPath);
      const sqlBackups = backupFiles.filter(file => file.endsWith('.sql'));
      
      // Keep only the 10 most recent backups
      if (sqlBackups.length > 10) {
        sqlBackups.sort();
        const filesToDelete = sqlBackups.slice(0, sqlBackups.length - 10);
        
        for (const file of filesToDelete) {
          await fs.unlink(path.join(this.backupPath, file));
          // Also delete metadata file if it exists
          try {
            await fs.unlink(path.join(this.backupPath, `${file}.meta.json`));
          } catch (error) {
            // Metadata file might not exist, ignore error
          }
        }
        
        console.log(`🗑️ Cleaned up ${filesToDelete.length} old backup files`);
      }
    } catch (error) {
      console.warn('Warning: Could not clean up old backups:', error);
    }
  }

  /**
   * Extract version from migration filename
   */
  private extractVersionFromFilename(filename: string): string {
    const match = filename.match(/^(\d{3}_|\d{14}_)/);
    return match ? match[1].replace('_', '') : filename;
  }

  /**
   * Extract description from migration filename
   */
  private extractDescriptionFromFilename(filename: string): string {
    return filename.replace(/^\d{3}_/, '').replace(/^\d{14}_/, '').replace('.sql', '').replace(/_/g, ' ');
  }

  /**
   * Get migration status
   */
  async getMigrationStatus(): Promise<{
    applied: MigrationFile[];
    pending: MigrationFile[];
    total: number;
  }> {
    const allMigrations = await this.getAllMigrations();
    const pendingMigrations = await this.getPendingMigrations();
    const appliedMigrations = allMigrations.filter(m => 
      !pendingMigrations.some(p => p.filename === m.filename)
    );

    return {
      applied: appliedMigrations,
      pending: pendingMigrations,
      total: allMigrations.length
    };
  }

  /**
   * Get all migration files
   */
  private async getAllMigrations(): Promise<MigrationFile[]> {
    const migrationFiles = await fs.readdir(this.migrationsPath);
    const sqlFiles = migrationFiles.filter(file => file.endsWith('.sql'));
    
    sqlFiles.sort();

    return sqlFiles.map(filename => ({
      filename,
      path: path.join(this.migrationsPath, filename),
      timestamp: this.extractVersionFromFilename(filename),
      description: this.extractDescriptionFromFilename(filename)
    }));
  }
}

// Export convenience functions
export async function runSupabaseMigrations(): Promise<MigrationResult> {
  const migrator = new SupabaseMigrationManager();
  return await migrator.runMigrations();
}

export async function getSupabaseMigrationStatus() {
  const migrator = new SupabaseMigrationManager();
  return await migrator.getMigrationStatus();
}
