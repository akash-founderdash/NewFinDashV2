import { createClient } from '@supabase/supabase-js';

interface Migration {
	id: string;
	name: string;
	sql: string;
	rollback?: string;
}

interface AppliedMigration {
	id: string;
	name: string;
	applied_at: string;
}

export class SupabaseMigrator {
	private supabase: any;

	constructor(supabaseUrl: string, serviceRoleKey: string) {
		this.supabase = createClient(supabaseUrl, serviceRoleKey);
	}

	async initializeMigrationTable(): Promise<void> {
		// Create migrations table if it doesn't exist
		const createTableSQL = `
			CREATE TABLE IF NOT EXISTS schema_migrations (
				id TEXT PRIMARY KEY,
				name TEXT NOT NULL,
				applied_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
			);
		`;

		try {
			const { error } = await this.supabase.rpc('exec_sql', { sql: createTableSQL });
			if (error) {
				throw new Error(`Failed to create migrations table: ${error.message}`);
			}
		} catch (error) {
			console.error('Error initializing migration table:', error);
			throw error;
		}
	}

	async getAppliedMigrations(): Promise<AppliedMigration[]> {
		await this.initializeMigrationTable();
		
		const { data, error } = await this.supabase
			.from('schema_migrations')
			.select('*')
			.order('applied_at', { ascending: true });

		if (error) {
			throw new Error(`Failed to get applied migrations: ${error.message}`);
		}

		return data || [];
	}

	async runMigrations(migrations: Migration[]): Promise<void> {
		await this.initializeMigrationTable();

		const applied = await this.getAppliedMigrations();
		const appliedIds = new Set(applied.map(m => m.id));

		const pendingMigrations = migrations.filter(m => !appliedIds.has(m.id));

		if (pendingMigrations.length === 0) {
			console.log('✅ No pending migrations to run.');
			return;
		}

		console.log(`📋 Found ${pendingMigrations.length} pending migrations:`);
		pendingMigrations.forEach(m => console.log(`  - ${m.name}`));

		for (const migration of pendingMigrations) {
			await this.runSingleMigration(migration);
		}
	}

	async runSingleMigration(migration: Migration): Promise<void> {
		console.log(`🚀 Running migration: ${migration.name}`);

		try {
			// Execute the migration SQL
			const { error: sqlError } = await this.supabase.rpc('exec_sql', { sql: migration.sql });
			if (sqlError) {
				throw new Error(`Migration SQL failed: ${sqlError.message}`);
			}

			// Record the migration as applied
			const { error: recordError } = await this.supabase
				.from('schema_migrations')
				.insert({
					id: migration.id,
					name: migration.name
				});

			if (recordError) {
				throw new Error(`Failed to record migration: ${recordError.message}`);
			}

			console.log(`✅ Migration completed: ${migration.name}`);
		} catch (error) {
			console.error(`❌ Migration failed: ${migration.name}`, error);
			throw error;
		}
	}

	async rollbackMigration(migration: Migration): Promise<void> {
		if (!migration.rollback) {
			throw new Error(`Migration ${migration.id} has no rollback SQL`);
		}

		console.log(`🔄 Rolling back migration: ${migration.name}`);

		try {
			// Execute rollback SQL
			const { error: sqlError } = await this.supabase.rpc('exec_sql', { sql: migration.rollback });
			if (sqlError) {
				throw new Error(`Rollback SQL failed: ${sqlError.message}`);
			}

			// Remove from migrations table
			const { error: deleteError } = await this.supabase
				.from('schema_migrations')
				.delete()
				.eq('id', migration.id);

			if (deleteError) {
				throw new Error(`Failed to remove migration record: ${deleteError.message}`);
			}

			console.log(`✅ Rollback completed: ${migration.name}`);
		} catch (error) {
			console.error(`❌ Rollback failed: ${migration.name}`, error);
			throw error;
		}
	}
}
