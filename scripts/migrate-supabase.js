#!/usr/bin/env node

/**
 * Supabase Migration CLI Script
 * Usage: npm run db:migrate
 */

const { runSupabaseMigrations, getSupabaseMigrationStatus, SupabaseMigrationManager } = require('../apps/web/lib/utils/supabaseMigrations');

const commands = {
    migrate: async () => {
        console.log('🚀 Running Supabase migrations...');
        const result = await runSupabaseMigrations();

        if (result.success) {
            console.log('✅ Migrations completed successfully!');
            console.log(`📋 Message: ${result.message}`);
            if (result.migrationFiles && result.migrationFiles.length > 0) {
                console.log('📁 Applied migrations:');
                result.migrationFiles.forEach(file => console.log(`   - ${file}`));
            }
        } else {
            console.error('❌ Migration failed!');
            console.error(`📋 Error: ${result.message}`);
            if (result.error) {
                console.error(`🔍 Details: ${result.error}`);
            }
            process.exit(1);
        }
    },

    status: async () => {
        console.log('📊 Getting migration status...');
        const status = await getSupabaseMigrationStatus();

        console.log(`📊 Migration Status:`);
        console.log(`   Total migrations: ${status.total}`);
        console.log(`   Applied: ${status.applied.length}`);
        console.log(`   Pending: ${status.pending.length}`);

        if (status.pending.length > 0) {
            console.log('\n⏳ Pending migrations:');
            status.pending.forEach(migration => {
                console.log(`   - ${migration.filename}: ${migration.description}`);
            });
        }

        if (status.applied.length > 0) {
            console.log('\n✅ Applied migrations:');
            status.applied.forEach(migration => {
                console.log(`   - ${migration.filename}: ${migration.description}`);
            });
        }
    },

    rollback: async () => {
        console.log('🔄 Rolling back database...');
        const migrator = new SupabaseMigrationManager();
        try {
            await migrator.rollback();
            console.log('✅ Rollback completed successfully!');
        } catch (error) {
            console.error('❌ Rollback failed!');
            console.error(`🔍 Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
            process.exit(1);
        }
    },

    backup: async () => {
        console.log('💾 Creating database backup...');
        const migrator = new SupabaseMigrationManager();
        try {
            await migrator.createBackup();
            console.log('✅ Backup created successfully!');
        } catch (error) {
            console.error('❌ Backup failed!');
            console.error(`🔍 Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
            process.exit(1);
        }
    },

    help: () => {
        console.log(`
🗄️  Supabase Migration CLI

Usage:
  npm run db:migrate          Run pending migrations
  npm run db:status           Check migration status
  npm run db:rollback         Rollback to last backup
  npm run db:backup           Create database backup
  npm run db:help             Show this help

Examples:
  npm run db:migrate          # Run all pending migrations
  npm run db:status           # Check which migrations are applied/pending
  npm run db:rollback         # Rollback database to previous state
  npm run db:backup           # Create a backup before making changes

Environment Variables:
  SUPABASE_URL                Supabase project URL
  SUPABASE_SERVICE_ROLE_KEY   Supabase service role key
  NEXT_PUBLIC_SUPABASE_URL    Public Supabase URL (fallback)
  NEXT_PUBLIC_SUPABASE_ANON_KEY  Public anon key (fallback)

Prerequisites:
  - Supabase CLI installed (npm install -g supabase)
  - Supabase project configured
  - Environment variables set
    `);
    }
};

// Parse command line arguments
const command = process.argv[2] || 'help';

// Execute command
if (commands[command]) {
    const result = commands[command]();
    if (result && typeof result.catch === 'function') {
        result.catch((error) => {
            console.error('❌ Command failed:', error);
            process.exit(1);
        });
    }
} else {
    console.error(`❌ Unknown command: ${command}`);
    console.log('Run "npm run db:help" for available commands');
    process.exit(1);
}
