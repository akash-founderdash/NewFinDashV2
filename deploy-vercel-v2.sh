#!/bin/bash

# 🚀 Complete A→Z Vercel Deployment Script
# Based on working setup: vercel --token $VERCEL_TOKEN --scope akash-founderdash-team --prod --yes --name newfindash

set -euo pipefail

# =============================================================================
# CONFIGURATION VARIABLES
# =============================================================================

# Main project directory - CHANGE THIS TO YOUR PROJECT PATH
PROJECT_DIR="${PROJECT_DIR:-/e/WORK/FounderDash/NewFinDash}"

# For monorepo projects, specify the app directory within the project
APP_SUBDIR="${APP_SUBDIR:-apps/web}"

# Vercel configuration
VERCEL_TOKEN="${VERCEL_TOKEN:-lOkY5J29sIWY9hVo9Ajn7X22}"
VERCEL_TOKEN_SECRET="${VERCEL_TOKEN_SECRET:-mvp-pipeline/vercel-token}"
TEAM_SLUG="${TEAM_SLUG:-akash-founderdash-team}"
PROJECT_NAME="${PROJECT_NAME:-newfindash}"
BUSINESS_NAME="${BUSINESS_NAME:-FinDash App}"
ENVIRONMENT="${ENVIRONMENT:-production}"

# Package manager configuration
PACKAGE_MANAGER="${PACKAGE_MANAGER:-pnpm}"

# Build configuration
BUILD_COMMAND="${BUILD_COMMAND:-build}"
INSTALL_COMMAND="${INSTALL_COMMAND:-install}"

# Retry configuration
MAX_RETRIES=3
RETRY_DELAY=10

# Logging configuration
LOG_LEVEL="${LOG_LEVEL:-INFO}"

# =============================================================================
# UTILITY FUNCTIONS
# =============================================================================

# Enhanced logging function with colors
log() {
    local level="$1"
    shift
    local message="$*"
    local timestamp=$(date '+%Y-%m-%d %H:%M:%S')
    
    # Color codes
    local RED='\033[0;31m'
    local GREEN='\033[0;32m'
    local YELLOW='\033[1;33m'
    local BLUE='\033[0;34m'
    local PURPLE='\033[0;35m'
    local CYAN='\033[0;36m'
    local NC='\033[0m' # No Color
    
    case "$level" in
        "ERROR")
            echo -e "${RED}[$timestamp] ❌ ERROR: $message${NC}" >&2
            ;;
        "WARN")
            echo -e "${YELLOW}[$timestamp] ⚠️  WARN: $message${NC}" >&2
            ;;
        "INFO")
            echo -e "${GREEN}[$timestamp] ℹ️  INFO: $message${NC}"
            ;;
        "DEBUG")
            if [ "${LOG_LEVEL}" = "DEBUG" ]; then
                echo -e "${BLUE}[$timestamp] 🐛 DEBUG: $message${NC}"
            fi
            ;;
        "STEP")
            echo -e "${PURPLE}[$timestamp] 🚀 STEP: $message${NC}"
            ;;
        "SUCCESS")
            echo -e "${CYAN}[$timestamp] ✅ SUCCESS: $message${NC}"
            ;;
    esac
    
    # Also log to JSON format for automation
    echo "{\"timestamp\":\"$timestamp\",\"level\":\"$level\",\"stage\":\"DEPLOY_V2\",\"message\":\"$message\"}" >> deployment-v2.log 2>/dev/null || true
}

log_error() { log "ERROR" "$@"; }
log_warn() { log "WARN" "$@"; }
log_info() { log "INFO" "$@"; }
log_debug() { log "DEBUG" "$@"; }
log_step() { log "STEP" "$@"; }
log_success() { log "SUCCESS" "$@"; }

# Print section headers
print_header() {
    local title="$1"
    local width=70
    local padding=$(( (width - ${#title}) / 2 ))
    
    echo ""
    echo "$(printf '=%.0s' $(seq 1 $width))"
    echo "$(printf '%*s' $padding '')$title"
    echo "$(printf '=%.0s' $(seq 1 $width))"
    echo ""
}

# Error handling
handle_error() {
    local exit_code=$?
    local line_number=$1
    log_error "Script failed at line $line_number with exit code $exit_code"
    log_error "Check deployment-v2.log for detailed information"
    
    # Cleanup on error
    cleanup_on_error
    
    exit $exit_code
}

trap 'handle_error $LINENO' ERR

# Retry function with exponential backoff
retry_with_backoff() {
    local cmd="$1"
    local description="${2:-Command}"
    local retries=0
    local delay=$RETRY_DELAY
    
    log_info "Executing: $description"
    
    while [ $retries -lt $MAX_RETRIES ]; do
        if eval "$cmd"; then
            log_success "$description completed successfully"
            return 0
        fi
        
        retries=$((retries + 1))
        if [ $retries -lt $MAX_RETRIES ]; then
            log_warn "$description failed, retrying in ${delay}s (attempt $retries/$MAX_RETRIES)"
            sleep $delay
            delay=$((delay * 2))  # Exponential backoff
        fi
    done
    
    log_error "$description failed after $MAX_RETRIES attempts"
    return 1
}

# =============================================================================
# A. INITIAL SETUP VALIDATION
# =============================================================================

validate_prerequisites() {
    print_header "A. INITIAL SETUP VALIDATION"
    
    log_step "Validating prerequisites..."
    
    # Check Node.js
    if ! command -v node >/dev/null 2>&1; then
        log_error "Node.js not found. Please install Node.js v18+ from https://nodejs.org/"
        exit 1
    fi
    
    local node_version=$(node --version | sed 's/v//')
    local major_version=$(echo "$node_version" | cut -d. -f1)
    
    if [ "$major_version" -lt 18 ]; then
        log_error "Node.js version $node_version is too old. Please install Node.js v18+"
        exit 1
    fi
    
    log_info "✅ Node.js version: v$node_version"
    
    # Check package manager
    if ! command -v "$PACKAGE_MANAGER" >/dev/null 2>&1; then
        log_warn "$PACKAGE_MANAGER not found. Installing..."
        if [ "$PACKAGE_MANAGER" = "pnpm" ]; then
            npm install -g pnpm
        elif [ "$PACKAGE_MANAGER" = "yarn" ]; then
            npm install -g yarn
        fi
    fi
    
    local pm_version=$($PACKAGE_MANAGER --version)
    log_info "✅ Package manager: $PACKAGE_MANAGER v$pm_version"
    
    # Check Vercel CLI
    if ! command -v vercel >/dev/null 2>&1; then
        log_info "Installing Vercel CLI..."
        npm install -g vercel@latest
    fi
    
    local vercel_version=$(vercel --version)
    log_info "✅ Vercel CLI: $vercel_version"
    
    log_success "Prerequisites validation completed"
}

get_vercel_token() {
    print_header "2️⃣ VERCEL TOKEN SETUP"
    
    log_step "Getting Vercel token..."
    
    # Try to get token from various sources
    if [ -z "$VERCEL_TOKEN" ]; then
        log_info "No VERCEL_TOKEN environment variable found"
        
        # Try AWS Secrets Manager if available
        if [ -n "$VERCEL_TOKEN_SECRET" ] && command -v aws >/dev/null 2>&1; then
            log_info "Attempting to retrieve token from AWS Secrets Manager..."
            
            VERCEL_TOKEN=$(aws secretsmanager get-secret-value \
                --secret-id "$VERCEL_TOKEN_SECRET" \
                --query SecretString \
                --output text 2>/dev/null || echo "")
            
            if [ -n "$VERCEL_TOKEN" ]; then
                log_success "Token retrieved from AWS Secrets Manager"
            fi
        fi
        
        # If still no token, prompt user with instructions
        if [ -z "$VERCEL_TOKEN" ]; then
            log_warn "No Vercel token found in environment or AWS Secrets Manager"
            echo ""
            echo "🔑 Please get your Vercel token:"
            echo "   1. Go to: https://vercel.com/account/tokens"
            echo "   2. Create a new token with appropriate permissions"
            echo "   3. Copy the token value"
            echo ""
            read -p "Enter your Vercel token: " VERCEL_TOKEN
            
            if [ -z "$VERCEL_TOKEN" ]; then
                log_error "No Vercel token provided. Cannot proceed."
                exit 1
            fi
        fi
    fi
    
    # Export the token
    export VERCEL_TOKEN="$VERCEL_TOKEN"
    log_debug "Vercel token set (${#VERCEL_TOKEN} characters)"
    
    log_success "Vercel token configured"
}

verify_team_scope() {
    print_header "3️⃣ TEAM SCOPE VERIFICATION"
    
    log_step "Verifying team scope: $TEAM_SLUG"
    
    # Test the token and verify team
    local teams_output
    if ! teams_output=$(vercel teams ls --token "$VERCEL_TOKEN" 2>&1); then
        log_error "Failed to list teams. Please check your Vercel token."
        exit 1
    fi
    
    log_debug "Teams output: $teams_output"
    
    # Check if our team exists (look for the team ID in the first column)
    if echo "$teams_output" | awk '{print $1}' | grep -q "^$TEAM_SLUG$"; then
        log_success "Team scope verified: $TEAM_SLUG"
    else
        log_warn "Team '$TEAM_SLUG' not found. Available teams:"
        echo "$teams_output"
        echo ""
        log_error "Please update TEAM_SLUG variable or check your team access"
        exit 1
    fi
}

# =============================================================================
# B. PROJECT PREPARATION
# =============================================================================

prepare_project_structure() {
    print_header "B. PROJECT PREPARATION"
    
    log_step "Preparing project structure..."
    
    # Validate project directory
    if [ ! -d "$PROJECT_DIR" ]; then
        log_error "Project directory not found: $PROJECT_DIR"
        log_error "Please update PROJECT_DIR variable"
        exit 1
    fi
    
    log_info "Project directory: $PROJECT_DIR"
    
    # Determine actual app directory
    if [ -n "$APP_SUBDIR" ] && [ -d "$PROJECT_DIR/$APP_SUBDIR" ]; then
        ACTUAL_APP_DIR="$PROJECT_DIR/$APP_SUBDIR"
        log_info "Detected monorepo structure with app at: $APP_SUBDIR"
    else
        ACTUAL_APP_DIR="$PROJECT_DIR"
        log_info "Using project root as app directory"
    fi
    
    export ACTUAL_APP_DIR
    log_info "App directory: $ACTUAL_APP_DIR"
    
    # Validate package.json exists
    if [ ! -f "$ACTUAL_APP_DIR/package.json" ]; then
        log_error "package.json not found in: $ACTUAL_APP_DIR"
        exit 1
    fi
    
    # Check if it's a Next.js project
    if grep -q "next" "$ACTUAL_APP_DIR/package.json"; then
        log_success "Next.js project detected"
    else
        log_warn "Next.js not detected in package.json - proceeding anyway"
    fi
    
    log_success "Project structure prepared"
}

configure_vercel_json() {
    print_header "2️⃣ VERCEL.JSON CONFIGURATION"
    
    log_step "Configuring vercel.json..."
    
    cd "$PROJECT_DIR"
    
    # Backup existing vercel.json if it exists
    if [ -f "vercel.json" ]; then
        log_info "Backing up existing vercel.json..."
        cp "vercel.json" "vercel.json.backup"
    fi
    
    # Create vercel.json based on project structure
    if [ "$ACTUAL_APP_DIR" != "$PROJECT_DIR" ]; then
        # Monorepo configuration
        local output_dir="$APP_SUBDIR/.next"
        log_info "Creating monorepo vercel.json configuration..."
        
        cat > vercel.json << EOF
{
  "version": 2,
  "name": "$PROJECT_NAME",
  "framework": "nextjs",
  "buildCommand": "cd $APP_SUBDIR && $PACKAGE_MANAGER run $BUILD_COMMAND",
  "installCommand": "$PACKAGE_MANAGER $INSTALL_COMMAND",
  "outputDirectory": "$output_dir"
}
EOF
    else
        # Single app configuration
        log_info "Creating single app vercel.json configuration..."
        
        cat > vercel.json << EOF
{
  "version": 2,
  "name": "$PROJECT_NAME",
  "framework": "nextjs",
  "buildCommand": "$PACKAGE_MANAGER run $BUILD_COMMAND",
  "installCommand": "$PACKAGE_MANAGER $INSTALL_COMMAND",
  "outputDirectory": ".next"
}
EOF
    fi
    
    log_success "vercel.json configured"
    log_debug "Configuration saved to: $PROJECT_DIR/vercel.json"
}

setup_vercel_project_linking() {
    print_header "3️⃣ VERCEL PROJECT LINKING"
    
    log_step "Setting up Vercel project linking..."
    
    cd "$PROJECT_DIR"
    
    # Create .vercel directory if it doesn't exist
    mkdir -p .vercel
    
    # Check if project is already linked
    if [ -f ".vercel/project.json" ]; then
        log_info "Project already linked. Backing up existing configuration..."
        cp ".vercel/project.json" ".vercel/project.json.backup"
    fi
    
    # Link project (this creates .vercel/project.json)
    log_info "Linking project to Vercel..."
    if vercel link --token "$VERCEL_TOKEN" --scope "$TEAM_SLUG" --yes; then
        log_success "Project linked successfully"
    else
        log_error "Failed to link project"
        exit 1
    fi
    
    # Verify .vercel/project.json was created
    if [ -f ".vercel/project.json" ]; then
        log_info "Project configuration created: .vercel/project.json"
        log_debug "Project ID: $(cat .vercel/project.json | grep -o '"projectId":"[^"]*"' | cut -d'"' -f4)"
    else
        log_error ".vercel/project.json not created"
        exit 1
    fi
    
    log_success "Vercel project linking completed"
}

# =============================================================================
# C. ENVIRONMENT VARIABLES (Optional)
# =============================================================================

setup_environment_variables() {
    print_header "C. ENVIRONMENT VARIABLES SETUP"
    
    log_step "Setting up environment variables..."
    
    # Check if .env.local exists and provide guidance
    if [ -f "$ACTUAL_APP_DIR/.env.local" ]; then
        log_info "Found .env.local file"
        log_info "📋 Remember to set these environment variables in Vercel Dashboard:"
        log_info "   Project → Settings → Environment Variables"
        echo ""
        log_info "Common variables to set:"
        echo "   • SUPABASE_URL"
        echo "   • SUPABASE_ANON_KEY"
        echo "   • BETTER_AUTH_SECRET"
        echo "   • GOOGLE_CLIENT_ID"
        echo "   • GITHUB_CLIENT_ID"
        echo "   • Any other API keys or secrets"
        echo ""
    else
        log_info "No .env.local file found - skipping environment variable setup"
    fi
    
    log_success "Environment variables guidance provided"
}

# =============================================================================
# D. LOCAL BUILD VERIFICATION
# =============================================================================

verify_local_build() {
    print_header "D. LOCAL BUILD VERIFICATION"
    
    log_step "Verifying local build..."
    
    cd "$ACTUAL_APP_DIR"
    
    # Install dependencies
    log_info "Installing dependencies..."
    if ! $PACKAGE_MANAGER $INSTALL_COMMAND; then
        log_error "Failed to install dependencies"
        exit 1
    fi
    
    log_success "Dependencies installed"
    
    # Build the project
    log_info "Building project..."
    if ! $PACKAGE_MANAGER run $BUILD_COMMAND; then
        log_error "Local build failed. Please fix build errors before deploying."
        exit 1
    fi
    
    log_success "Local build verification completed"
    
    # Optional: Start the app briefly to verify it works
    if command -v timeout >/dev/null 2>&1; then
        log_info "Testing if app starts correctly..."
        if timeout 10s $PACKAGE_MANAGER run start >/dev/null 2>&1 || [ $? -eq 124 ]; then
            log_success "App starts successfully"
        else
            log_warn "App start test failed, but continuing with deployment"
        fi
    fi
}

# =============================================================================
# E. AUTOMATED DEPLOYMENT
# =============================================================================

deploy_to_vercel() {
    print_header "E. AUTOMATED DEPLOYMENT"
    
    log_step "Deploying to Vercel..."
    
    cd "$PROJECT_DIR"
    
    # The working deployment command based on your successful setup
    local deploy_cmd="vercel --token \"$VERCEL_TOKEN\" --scope \"$TEAM_SLUG\" --prod --yes --name \"$PROJECT_NAME\""
    
    log_info "Deployment command: vercel --scope $TEAM_SLUG --prod --yes --name $PROJECT_NAME"
    log_info "Working directory: $(pwd)"
    
    # Execute deployment with retry
    local deployment_output=""
    local deployment_url=""
    
    if deployment_output=$(retry_with_backoff "$deploy_cmd" "Vercel deployment"); then
        log_success "Deployment command executed successfully"
        
        # Extract deployment URL from output
        deployment_url=$(echo "$deployment_output" | grep -E "https://[^[:space:]]*\.vercel\.app" | tail -1 | tr -d ' ')
        
        # Alternative URL extraction methods
        if [ -z "$deployment_url" ]; then
            log_info "Trying alternative URL extraction methods..."
            
            # Look for "Preview:" or "Production:" lines
            deployment_url=$(echo "$deployment_output" | grep -E "(Preview|Production|Deployed to):" | grep -oE "https://[^[:space:]]*\.vercel\.app" | tail -1)
            
            # Look for any vercel.app URL
            if [ -z "$deployment_url" ]; then
                deployment_url=$(echo "$deployment_output" | grep -oE "https://[a-zA-Z0-9-]+\.vercel\.app" | tail -1)
            fi
        fi
        
        if [ -n "$deployment_url" ]; then
            log_success "🚀 Deployment successful!"
            log_success "🌐 Application URL: $deployment_url"
            
            # Save deployment URL
            echo "$deployment_url" > deployment_url.txt
            echo "$deployment_url" > "$PROJECT_DIR/deployment_url.txt"
            
            # Export for verification
            export DEPLOYMENT_URL="$deployment_url"
            
            return 0
        else
            log_error "Could not extract deployment URL from output"
            log_debug "Deployment output: $deployment_output"
            return 1
        fi
    else
        log_error "Deployment failed"
        return 1
    fi
}

# =============================================================================
# F. DEPLOYMENT VERIFICATION
# =============================================================================

verify_deployment() {
    print_header "F. DEPLOYMENT VERIFICATION"
    
    log_step "Verifying deployment..."
    
    if [ -z "${DEPLOYMENT_URL:-}" ]; then
        if [ -f "deployment_url.txt" ]; then
            DEPLOYMENT_URL=$(cat deployment_url.txt)
        else
            log_error "No deployment URL available for verification"
            return 1
        fi
    fi
    
    log_info "Testing deployment: $DEPLOYMENT_URL"
    
    # Test deployment accessibility
    local max_attempts=5
    local attempt=1
    
    while [ $attempt -le $max_attempts ]; do
        log_info "Verification attempt $attempt/$max_attempts..."
        
        local http_status
        http_status=$(curl -s -o /dev/null -w "%{http_code}" --max-time 30 "$DEPLOYMENT_URL" || echo "000")
        
        case "$http_status" in
            "200"|"301"|"302")
                log_success "✅ Deployment verification successful (HTTP $http_status)"
                log_success "🌐 Your application is live and accessible!"
                return 0
                ;;
            "000")
                log_warn "Connection failed (attempt $attempt/$max_attempts)"
                ;;
            *)
                log_warn "Unexpected HTTP status: $http_status (attempt $attempt/$max_attempts)"
                ;;
        esac
        
        if [ $attempt -lt $max_attempts ]; then
            sleep 10
        fi
        
        attempt=$((attempt + 1))
    done
    
    log_error "Deployment verification failed after $max_attempts attempts"
    return 1
}

# =============================================================================
# G. CLEANUP AND AUTOMATION SETUP
# =============================================================================

cleanup_and_restore() {
    print_header "G. CLEANUP"
    
    log_step "Cleaning up..."
    
    cd "$PROJECT_DIR"
    
    # Restore original vercel.json if backup exists
    if [ -f "vercel.json.backup" ]; then
        log_info "Restoring original vercel.json..."
        mv "vercel.json.backup" "vercel.json"
    fi
    
    # Restore original .vercel/project.json if backup exists
    if [ -f ".vercel/project.json.backup" ]; then
        log_info "Restoring original .vercel/project.json..."
        mv ".vercel/project.json.backup" ".vercel/project.json"
    fi
    
    log_success "Cleanup completed"
}

cleanup_on_error() {
    log_warn "Performing emergency cleanup due to error..."
    
    cd "$PROJECT_DIR" 2>/dev/null || return
    
    # Restore backups if they exist
    [ -f "vercel.json.backup" ] && mv "vercel.json.backup" "vercel.json"
    [ -f ".vercel/project.json.backup" ] && mv ".vercel/project.json.backup" ".vercel/project.json"
    
    log_info "Emergency cleanup completed"
}

setup_automation_guidance() {
    print_header "📚 AUTOMATION SETUP GUIDANCE"
    
    log_info "🎯 Your deployment is complete! Here's how to automate it further:"
    echo ""
    echo "1️⃣ **Create GitHub Action** (.github/workflows/deploy.yml):"
    cat << 'EOF'
name: Deploy to Vercel
on:
  push:
    branches: [ main ]
jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v3
        with:
          version: 9
      - run: pnpm install
      - run: pnpm build
      - run: vercel --token ${{ secrets.VERCEL_TOKEN }} --scope akash-founderdash-team --prod --yes --name newfindash
EOF
    echo ""
    echo "2️⃣ **Add Vercel token to GitHub Secrets:**"
    echo "   Settings → Secrets → Actions → New secret → VERCEL_TOKEN"
    echo ""
    echo "3️⃣ **Manual deployment command:**"
    echo "   ./deploy-vercel-v2.sh"
    echo ""
    echo "4️⃣ **Environment variables:**"
    echo "   Set in Vercel Dashboard → Project → Settings → Environment Variables"
    echo ""
}

# =============================================================================
# MAIN DEPLOYMENT WORKFLOW
# =============================================================================

print_deployment_summary() {
    print_header "🎉 DEPLOYMENT SUMMARY"
    
    echo ""
    echo "🎊 Deployment completed successfully!"
    echo ""
    echo "📊 **Summary:**"
    echo "   • Project: $BUSINESS_NAME"
    echo "   • Vercel Project: $PROJECT_NAME"
    echo "   • Team: $TEAM_SLUG"
    echo "   • Environment: $ENVIRONMENT"
    echo "   • Package Manager: $PACKAGE_MANAGER"
    echo "   • Project Directory: $PROJECT_DIR"
    
    if [ -n "${DEPLOYMENT_URL:-}" ]; then
        echo "   • Application URL: $DEPLOYMENT_URL"
        echo ""
        echo "🌐 **Your application is now live at:**"
        echo "   $DEPLOYMENT_URL"
    fi
    
    echo ""
    echo "📋 **Next Steps:**"
    echo "   1. Test your application thoroughly"
    echo "   2. Set up custom domain (if needed)"
    echo "   3. Configure environment variables (if needed)"
    echo "   4. Set up CI/CD automation (GitHub Actions)"
    echo "   5. Set up monitoring and analytics"
    echo ""
    echo "🚀 **Future deployments:**"
    echo "   Run: ./deploy-vercel-v2.sh"
    echo ""
}

main() {
    # Initialize logging
    echo "# Vercel Deployment V2 Log - $(date)" > deployment-v2.log
    
    print_header "🚀 COMPLETE A→Z VERCEL DEPLOYMENT"
    
    log_info "Starting A→Z deployment process..."
    log_info "Project: $BUSINESS_NAME"
    log_info "Target: $PROJECT_DIR"
    log_info "Team: $TEAM_SLUG"
    log_info "Package Manager: $PACKAGE_MANAGER"
    
    # Execute A→Z deployment pipeline
    validate_prerequisites          # A. Initial Setup
    get_vercel_token               # 2️⃣ Get Vercel Token  
    verify_team_scope              # 3️⃣ Verify Team Scope
    
    prepare_project_structure      # B. Project Preparation
    configure_vercel_json          # 2️⃣ Configure vercel.json
    setup_vercel_project_linking   # 3️⃣ Setup Project Linking
    
    setup_environment_variables    # C. Environment Variables
    
    verify_local_build            # D. Local Build Verification
    
    deploy_to_vercel              # E. Automated Deployment
    
    verify_deployment             # F. Deployment Verification
    
    cleanup_and_restore           # G. Cleanup
    setup_automation_guidance     # Automation guidance
    
    # Print final summary
    print_deployment_summary
    
    log_success "🎉 A→Z deployment pipeline completed successfully!"
}

# =============================================================================
# SCRIPT EXECUTION
# =============================================================================

# Handle script arguments
case "${1:-}" in
    "--help"|"-h")
        echo "🚀 Complete A→Z Vercel Deployment Script"
        echo "Usage: $0 [options]"
        echo ""
        echo "Environment Variables:"
        echo "  PROJECT_DIR           - Path to your project (default: /e/WORK/FounderDash/NewFinDash)"
        echo "  APP_SUBDIR           - App subdirectory for monorepos (default: apps/web)"
        echo "  VERCEL_TOKEN         - Your Vercel authentication token"
        echo "  TEAM_SLUG            - Your Vercel team/org slug (default: akash-founderdash-team)"
        echo "  PROJECT_NAME         - Vercel project name (default: newfindash)"
        echo "  BUSINESS_NAME        - Display name (default: FinDash App)"
        echo "  PACKAGE_MANAGER      - Package manager to use (default: pnpm)"
        echo "  LOG_LEVEL            - Logging level (INFO, DEBUG)"
        echo ""
        echo "Examples:"
        echo "  # Deploy with defaults"
        echo "  $0"
        echo ""
        echo "  # Deploy with custom settings"
        echo "  PROJECT_DIR=/path/to/project TEAM_SLUG=my-team $0"
        echo ""
        echo "  # Deploy with debug logging"
        echo "  LOG_LEVEL=DEBUG $0"
        echo ""
        echo "This script implements the complete A→Z deployment guide:"
        echo "  A. Initial Setup Validation"
        echo "  B. Project Preparation" 
        echo "  C. Environment Variables"
        echo "  D. Local Build Verification"
        echo "  E. Automated Deployment"
        echo "  F. Deployment Verification"
        echo "  G. Cleanup & Automation Guidance"
        echo ""
        exit 0
        ;;
    "--validate")
        validate_prerequisites
        get_vercel_token
        verify_team_scope
        log_success "Validation completed successfully"
        exit 0
        ;;
    "--build-only")
        prepare_project_structure
        verify_local_build
        log_success "Build verification completed successfully"
        exit 0
        ;;
    *)
        # Run main A→Z deployment
        main "$@"
        ;;
esac