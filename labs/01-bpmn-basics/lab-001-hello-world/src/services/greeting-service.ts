import { GreetingResult, GreetingLanguage } from '../types/greeting.types';

/**
 * Service for generating personalized greeting messages
 *
 * This service encapsulates the business logic for creating greetings
 * in different languages. It is framework-agnostic and easily testable.
 */
export class GreetingService {
  /**
   * Greeting templates for supported languages
   */
  private readonly greetingTemplates: Record<GreetingLanguage, string> = {
    en: 'Hello, {name}!',
    es: '¡Hola, {name}!',
    fr: 'Bonjour, {name}!',
  };

  /**
   * Default language when none is specified
   */
  private readonly defaultLanguage: GreetingLanguage = 'en';

  /**
   * Creates a personalized greeting message
   *
   * @param name - Person's name to greet
   * @param language - Language code (en, es, fr), defaults to 'en'
   * @returns Greeting result with message and timestamp
   *
   * @example
   * ```typescript
   * const service = new GreetingService();
   * const result = service.createGreeting('Alice', 'en');
   * // result.message: "Hello, Alice!"
   * ```
   */
  createGreeting(name: string, language?: string): GreetingResult {
    // Trim whitespace from name
    const trimmedName = name.trim();

    // Normalize language to lowercase
    const normalizedLanguage = language?.toLowerCase() as GreetingLanguage;

    // Get template for language, or default to English
    const template = this.getGreetingTemplate(normalizedLanguage);

    // Format the greeting message
    const message = template.replace('{name}', trimmedName);

    // Generate ISO timestamp
    const timestamp = new Date().toISOString();

    return {
      message,
      timestamp,
    };
  }

  /**
   * Gets the greeting template for a language
   *
   * @param language - Language code
   * @returns Greeting template
   * @private
   */
  private getGreetingTemplate(language?: GreetingLanguage): string {
    // If language is not provided or not supported, use default
    if (!language || !this.greetingTemplates[language]) {
      return this.greetingTemplates[this.defaultLanguage];
    }

    return this.greetingTemplates[language];
  }
}
