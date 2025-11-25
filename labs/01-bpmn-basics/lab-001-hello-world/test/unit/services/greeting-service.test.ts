import { GreetingService } from '../../../src/services/greeting-service';

describe('GreetingService', () => {
  let service: GreetingService;

  beforeEach(() => {
    service = new GreetingService();
  });

  describe('createGreeting', () => {
    describe('Happy Path', () => {
      it('should create English greeting', () => {
        // Arrange
        const name = 'Alice';
        const language = 'en';

        // Act
        const result = service.createGreeting(name, language);

        // Assert
        expect(result.message).toBe('Hello, Alice!');
        expect(result.timestamp).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/);
      });

      it('should create Spanish greeting', () => {
        // Arrange
        const name = 'Carlos';
        const language = 'es';

        // Act
        const result = service.createGreeting(name, language);

        // Assert
        expect(result.message).toBe('¡Hola, Carlos!');
      });

      it('should create French greeting', () => {
        // Arrange
        const name = 'Marie';
        const language = 'fr';

        // Act
        const result = service.createGreeting(name, language);

        // Assert
        expect(result.message).toBe('Bonjour, Marie!');
      });

      it('should default to English when language not specified', () => {
        // Arrange
        const name = 'Bob';

        // Act
        const result = service.createGreeting(name);

        // Assert
        expect(result.message).toBe('Hello, Bob!');
      });

      it('should default to English for unknown language', () => {
        // Arrange
        const name = 'John';
        const language = 'de'; // German not supported

        // Act
        const result = service.createGreeting(name, language);

        // Assert
        expect(result.message).toBe('Hello, John!');
      });
    });

    describe('Edge Cases', () => {
      it('should handle names with special characters', () => {
        // Arrange
        const name = "O'Brien";
        const language = 'en';

        // Act
        const result = service.createGreeting(name, language);

        // Assert
        expect(result.message).toBe("Hello, O'Brien!");
      });

      it('should handle names with accents', () => {
        // Arrange
        const name = 'José';
        const language = 'es';

        // Act
        const result = service.createGreeting(name, language);

        // Assert
        expect(result.message).toBe('¡Hola, José!');
      });

      it('should trim whitespace from names', () => {
        // Arrange
        const name = '  Alice  ';
        const language = 'en';

        // Act
        const result = service.createGreeting(name, language);

        // Assert
        expect(result.message).toBe('Hello, Alice!');
      });

      it('should handle very long names', () => {
        // Arrange
        const name = 'A'.repeat(1000);
        const language = 'en';

        // Act
        const result = service.createGreeting(name, language);

        // Assert
        expect(result.message).toContain('Hello,');
        expect(result.message).toContain('A'.repeat(1000));
      });

      it('should handle empty string after trim', () => {
        // Arrange
        const name = '   ';
        const language = 'en';

        // Act
        const result = service.createGreeting(name, language);

        // Assert
        // Service doesn't validate, just formats
        expect(result.message).toBe('Hello, !');
      });
    });

    describe('Timestamp', () => {
      it('should return valid ISO 8601 timestamp', () => {
        // Act
        const result = service.createGreeting('Alice', 'en');

        // Assert
        const timestamp = new Date(result.timestamp);
        expect(timestamp.toISOString()).toBe(result.timestamp);
      });

      it('should return current timestamp', () => {
        // Arrange
        const before = new Date();

        // Act
        const result = service.createGreeting('Alice', 'en');

        // Assert
        const after = new Date();
        const timestamp = new Date(result.timestamp);

        expect(timestamp.getTime()).toBeGreaterThanOrEqual(before.getTime());
        expect(timestamp.getTime()).toBeLessThanOrEqual(after.getTime());
      });
    });

    describe('Language Variations', () => {
      it('should handle uppercase language code', () => {
        // Act
        const result = service.createGreeting('Alice', 'EN');

        // Assert
        expect(result.message).toBe('Hello, Alice!');
      });

      it('should handle mixed case language code', () => {
        // Act
        const result = service.createGreeting('Alice', 'En');

        // Assert
        expect(result.message).toBe('Hello, Alice!');
      });
    });
  });
});
