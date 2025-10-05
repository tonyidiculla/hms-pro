# Contributing to HMS Pro

We're excited that you're interested in contributing to HMS Pro! This document provides guidelines and information for contributors.

## Code of Conduct

By participating in this project, you agree to abide by our Code of Conduct. We expect all contributors to be respectful and professional.

## How to Contribute

### Reporting Issues
- Use the GitHub issue tracker
- Search existing issues before creating new ones
- Provide detailed information about bugs
- Include steps to reproduce issues
- Add screenshots or videos when helpful

### Feature Requests
- Check if the feature already exists or is planned
- Provide clear use cases and benefits
- Discuss the feature in an issue before implementation

### Code Contributions

#### Getting Started
1. Fork the repository
2. Clone your fork: `git clone https://github.com/your-username/hms-pro.git`
3. Run setup script: `./scripts/setup.sh`
4. Create a feature branch: `git checkout -b feature/your-feature-name`

#### Development Process
1. Make your changes
2. Add tests for new functionality
3. Update documentation as needed
4. Run tests: `npm test`
5. Run type checking: `npm run type-check`
6. Run linting: `npm run lint`
7. Commit your changes with descriptive messages

#### Pull Request Process
1. Update the README.md with details of changes if needed
2. Update documentation in the `/docs` folder
3. Ensure all tests pass
4. Create a pull request with:
   - Clear title and description
   - Reference to related issues
   - Screenshots for UI changes
   - Breaking changes noted

## Development Guidelines

### Code Style
- Use TypeScript for all new code
- Follow existing naming conventions
- Use Prettier for code formatting
- Follow ESLint rules
- Write meaningful comments for complex logic

### Component Guidelines
- Keep components small and focused
- Use props interfaces for type safety
- Implement proper error handling
- Include loading states
- Make components accessible

### Testing
- Write unit tests for utility functions
- Test components with React Testing Library
- Include integration tests for API endpoints
- Maintain test coverage above 80%

### Documentation
- Update relevant documentation for changes
- Include JSDoc comments for functions
- Add examples for complex features
- Keep API documentation in sync

## Project Structure

See [PROJECT_STRUCTURE.md](./PROJECT_STRUCTURE.md) for detailed information about the codebase organization.

## Module Development

### Creating New Modules
1. Create module directory in `/src/modules/`
2. Add module types in `/src/types/modules/`
3. Create module documentation in `/docs/modules/`
4. Add to module list in organization dashboard
5. Include in subscription tiers

### Module Structure
```
module-name/
├── components/
├── hooks/
├── types.ts
├── utils.ts
└── index.ts
```

## Database Changes

### Schema Updates
1. Update types in `/src/types/supabase.ts`
2. Document changes in `/docs/architecture/database-schema.md`
3. Create migration scripts if needed
4. Test with existing data

### API Changes
1. Update API documentation in `/docs/api/`
2. Maintain backward compatibility when possible
3. Version breaking changes appropriately
4. Update SDK examples

## Testing Guidelines

### Unit Tests
```javascript
// Example test structure
describe('Component/Function Name', () => {
  it('should handle normal case', () => {
    // Test implementation
  })

  it('should handle edge cases', () => {
    // Test edge cases
  })

  it('should handle errors gracefully', () => {
    // Test error handling
  })
})
```

### Integration Tests
- Test complete user workflows
- Test API endpoint interactions
- Verify database operations
- Test module integrations

## Commit Message Format

Use conventional commits format:
```
type(scope): description

body (optional)

footer (optional)
```

Types:
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `style`: Code style changes
- `refactor`: Code refactoring
- `test`: Adding or updating tests
- `chore`: Maintenance tasks

Examples:
```
feat(outpatient): add appointment reminder system
fix(billing): resolve tax calculation error
docs(api): update organization endpoints
```

## Release Process

### Version Numbering
We use Semantic Versioning (SemVer):
- MAJOR.MINOR.PATCH
- Major: Breaking changes
- Minor: New features, backward compatible
- Patch: Bug fixes, backward compatible

### Release Checklist
- [ ] All tests pass
- [ ] Documentation updated
- [ ] Changelog updated
- [ ] Version number bumped
- [ ] Database migrations tested
- [ ] Security review completed

## Security

### Reporting Security Issues
- Do not create public issues for security vulnerabilities
- Email security concerns to: security@hmspro.com
- Include detailed information about the vulnerability
- Allow time for investigation before public disclosure

### Security Guidelines
- Validate all user inputs
- Use parameterized queries
- Implement proper authentication
- Follow OWASP guidelines
- Keep dependencies updated

## Performance

### Performance Guidelines
- Optimize database queries
- Use appropriate caching strategies
- Minimize bundle sizes
- Implement proper loading states
- Consider mobile performance

### Performance Testing
- Test with realistic data volumes
- Monitor memory usage
- Check for memory leaks
- Verify responsive design
- Test on various devices

## Accessibility

### Accessibility Requirements
- Follow WCAG 2.1 AA guidelines
- Ensure keyboard navigation works
- Provide proper ARIA labels
- Maintain sufficient color contrast
- Support screen readers

## Questions and Support

### Getting Help
- Check existing documentation first
- Search GitHub issues
- Ask questions in discussions
- Join our community chat

### Maintainer Contact
- Create an issue for bugs or features
- Use discussions for questions
- Email for security issues
- Follow project updates

## Recognition

Contributors will be recognized in:
- CONTRIBUTORS.md file
- Release notes for significant contributions
- Project documentation
- Community highlights

## License

By contributing to HMS Pro, you agree that your contributions will be licensed under the same license as the project.

---

Thank you for contributing to HMS Pro! Your help makes this project better for the veterinary community. 🐾