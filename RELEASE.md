# Release Process

This document describes how to release new versions of the Problems as File VS Code extension.

## Automated Releases

### Tag-based Releases (Recommended)

1. **Create and push a version tag:**
   ```bash
   # For patch version (0.0.1 -> 0.0.2)
   git tag v0.0.2
   git push origin v0.0.2
   
   # For minor version (0.0.1 -> 0.1.0)
   git tag v0.1.0
   git push origin v0.1.0
   
   # For major version (0.0.1 -> 1.0.0)
   git tag v1.0.0
   git push origin v1.0.0
   ```

2. **GitHub Actions will automatically:**
   - Build and test the extension
   - Create a VSIX package
   - Create a GitHub Release
   - Publish to VS Code Marketplace (if `VSCE_PAT` is configured)
   - Publish to Open VSX Registry (if `OPENVSX_PAT` is configured)

### Manual Workflow Releases

1. **Go to GitHub Actions → Release workflow**
2. **Click "Run workflow"**
3. **Enter version number** (e.g., `1.0.0`)
4. **Choose if it's a prerelease**
5. **The workflow will handle the rest**

## Local Development

### Building and Packaging

```bash
# Install dependencies
pnpm install

# Build the extension
pnpm run build

# Create VSIX package
pnpm run package

# Clean build artifacts
pnpm run clean
```

### Version Management

```bash
# Bump patch version and push tag
pnpm run release:patch

# Bump minor version and push tag  
pnpm run release:minor

# Bump major version and push tag
pnpm run release:major
```

### Publishing Locally

```bash
# Publish to VS Code Marketplace
pnpm run publish

# Publish as beta/pre-release
pnpm run publish:beta
```

## Required Secrets

To enable automatic publishing, configure these secrets in your GitHub repository:

### VS Code Marketplace
- **Name:** `VSCE_PAT`
- **Value:** Your Visual Studio Marketplace Personal Access Token
- **How to get:**
  1. Go to [Visual Studio Marketplace](https://marketplace.visualstudio.com/)
  2. Sign in with your Microsoft account
  3. Go to "Publisher Management"
  4. Click "Personal Access Tokens"
  5. Create a new token with "Marketplace" scope

### Open VSX Registry (Optional)
- **Name:** `OPENVSX_PAT`
- **Value:** Your Open VSX Personal Access Token
- **How to get:**
  1. Go to [Open VSX Registry](https://open-vsx.org/)
  2. Sign in with your GitHub account
  3. Go to your profile → "Access Tokens"
  4. Create a new token

## CI/CD Pipeline

### CI Workflow (`.github/workflows/ci.yml`)
- **Triggers:** Push to main/develop, Pull Requests, Manual
- **Actions:**
  - Type checking
  - Linting
  - Building
  - Packaging (VSIX)
  - Upload artifacts

### Release Workflow (`.github/workflows/release.yml`)
- **Triggers:** Git tags starting with `v*`, Manual dispatch
- **Actions:**
  - Full build and validation
  - Version bumping
  - GitHub Release creation
  - VS Code Marketplace publishing
  - Open VSX Registry publishing
  - Artifact upload

## Testing Before Release

1. **Local testing:**
   ```bash
   pnpm run build
   pnpm run package
   # Install the generated .vsix file in VS Code for testing
   ```

2. **CI testing:**
   - Push changes to a feature branch
   - Create a pull request
   - Check that CI passes
   - Download the VSIX artifact from the CI run

## Release Checklist

Before releasing:

- [ ] All tests pass (when tests are added)
- [ ] Code is properly linted
- [ ] Extension builds successfully
- [ ] Version number is updated correctly
- [ ] CHANGELOG.md is updated
- [ ] README.md is up to date
- [ ] Test the VSIX package locally

After releasing:

- [ ] Verify GitHub Release is created
- [ ] Verify extension appears in VS Code Marketplace
- [ ] Verify extension appears in Open VSX Registry (if enabled)
- [ ] Test installing from marketplace
- [ ] Update any documentation or announcements

## Troubleshooting

### Common Issues

1. **Publishing fails with authentication error:**
   - Check that `VSCE_PAT` secret is correctly set
   - Ensure the token has proper permissions
   - Verify the publisher name matches your marketplace publisher

2. **Build fails:**
   - Check the build logs in GitHub Actions
   - Ensure all dependencies are properly installed
   - Verify TypeScript compilation passes

3. **VSIX package is too large:**
   - Check `.vscodeignore` file
   - Ensure unnecessary files are excluded
   - Review the package contents

### Getting Help

- Check the [GitHub Actions logs](https://github.com/AloisCRR/problems-as-file/actions)
- Review the [VSCE documentation](https://code.visualstudio.com/api/working-with-extensions/publishing-extension)
- Check the [VS Code Extension API documentation](https://code.visualstudio.com/api)