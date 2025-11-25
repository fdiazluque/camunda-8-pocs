/**
 * Type definitions for the Hello World workflow
 */

/**
 * Supported languages for greetings
 */
export type GreetingLanguage = 'en' | 'es' | 'fr';

/**
 * Input variables for the Say Hello worker
 */
export interface SayHelloInput {
  /**
   * Person's name to greet (required)
   */
  name: string;

  /**
   * Language for the greeting (optional, defaults to 'en')
   */
  language?: GreetingLanguage | string;
}

/**
 * Output variables from the Say Hello worker
 */
export interface SayHelloOutput {
  /**
   * Personalized greeting message
   */
  greeting: string;

  /**
   * ISO timestamp when greeting was created
   */
  timestamp: string;
}

/**
 * Result from the greeting service
 */
export interface GreetingResult {
  /**
   * Generated greeting message
   */
  message: string;

  /**
   * ISO timestamp
   */
  timestamp: string;
}
