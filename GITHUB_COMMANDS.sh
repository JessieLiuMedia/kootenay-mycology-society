#!/bin/bash
# GitHub Publishing - Ready-to-Use Commands
# ============================================
# Copy and paste the commands below to publish your project to GitHub
# 
# IMPORTANT: Replace YOUR-USERNAME with your actual GitHub username!

# ============================================================================
# STEP 1: CREATE REPOSITORY ON GITHUB
# ============================================================================
# 
# Before running any commands below:
# 
# 1. Go to: https://github.com/new
# 2. Fill in:
#    - Repository name: kootenay-mycology-society
#    - Description: Self-managed website platform for Kootenay Mycological Society
#    - Choose: Public (recommended)
# 3. Do NOT check "Initialize with README"
# 4. Click "Create repository"
# 5. Return here and follow the commands below
#
# ============================================================================

# ============================================================================
# STEP 2: VERIFY LOCAL GIT IS SET UP (Already done! Just verify)
# ============================================================================

cd /home/jl/mycology

# Check status (should say "nothing to commit")
git status

# Check what's committed
git log --oneline -1


# ============================================================================
# STEP 3: ADD GITHUB REMOTE
# ============================================================================
# 
# This tells your local git where the remote repository is
# Replace YOUR-USERNAME with your actual GitHub username
#

git remote add origin https://github.com/YOUR-USERNAME/kootenay-mycology-society.git


# ============================================================================
# STEP 4: RENAME BRANCH TO MAIN
# ============================================================================
# 
# Modern GitHub uses "main" as the default branch name
#

git branch -m master main


# ============================================================================
# STEP 5: PUSH TO GITHUB
# ============================================================================
# 
# This uploads all your code to GitHub
# You'll be prompted for authentication:
#   Username: YOUR-GITHUB-USERNAME
#   Password: YOUR-GITHUB-PERSONAL-ACCESS-TOKEN (see below)
#

git push -u origin main


# ============================================================================
# AUTHENTICATION: GET YOUR PERSONAL ACCESS TOKEN
# ============================================================================
# 
# When you run "git push", it will ask for a password.
# DO NOT use your GitHub password!
# Instead, use a Personal Access Token:
#
# 1. Go to: https://github.com/settings/tokens
# 2. Click: "Generate new token" → "Generate new token (classic)"
# 3. Fill in:
#    - Token name: kootenay-website
#    - Expiration: 90 days (or your preference)
#    - Scopes: Check "repo" (full control of repositories)
# 4. Click "Generate token"
# 5. COPY the token (it only shows once!)
# 6. Paste it when git asks for "password"
#
# ============================================================================


# ============================================================================
# STEP 6: VERIFY IT WORKED
# ============================================================================
# 
# After push completes, verify:
#

git remote -v
# Should show:
# origin  https://github.com/YOUR-USERNAME/kootenay-mycology-society.git (fetch)
# origin  https://github.com/YOUR-USERNAME/kootenay-mycology-society.git (push)

# Check branch
git branch

# ============================================================================
# DONE! ✅
# ============================================================================
#
# Your repository is now on GitHub at:
# https://github.com/YOUR-USERNAME/kootenay-mycology-society
#
# Share this link with your team!
#
# ============================================================================


# ============================================================================
# GOING FORWARD: NORMAL WORKFLOW
# ============================================================================
# 
# After first push, your workflow is simple:
#

# Make changes to files...

# Stage changes
git add .

# Commit with message
git commit -m "Describe what changed"

# Push to GitHub
git push

# That's it! Changes are on GitHub.
#
# ============================================================================


# ============================================================================
# HELPFUL COMMANDS
# ============================================================================
#

# View commit history
git log --oneline -5

# See what changed
git status

# See differences
git diff

# Create a new branch for features
git checkout -b feature/my-new-feature
git push -u origin feature/my-new-feature

# View all branches
git branch -a

# Switch branches
git checkout main
git checkout feature/my-new-feature

# Delete a branch
git branch -d feature/old-feature

# ============================================================================
