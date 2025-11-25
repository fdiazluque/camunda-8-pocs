import { ZBClient } from 'zeebe-node';
import {
  logJobActivated,
  logJobCompleted,
  logJobError,
  logJobFailure,
} from '@shared/camunda-utils';
import { GreetingService } from '../services/greeting-service';
import { SayHelloInput, SayHelloOutput } from '../types/greeting.types';

/**
 * Creates the Say Hello worker
 *
 * This worker processes "say-hello" tasks by generating personalized
 * greeting messages based on the input name and language.
 *
 * @param client - Zeebe client instance
 * @param greetingService - Service for generating greetings (optional, for testing)
 * @returns Worker instance
 *
 * @example
 * ```typescript
 * const client = createCamundaClient();
 * const worker = createSayHelloWorker(client);
 * console.log('Say Hello worker started');
 * ```
 */
export function createSayHelloWorker(
  client: ZBClient,
  greetingService: GreetingService = new GreetingService()
) {
  return client.createWorker<SayHelloInput, SayHelloOutput>({
    taskType: 'say-hello',
    taskHandler: async (job) => {
      try {
        logJobActivated('say-hello', job.key, job.variables);

        // Extract input variables
        const { name, language } = job.variables;

        // Validate required fields
        if (name === undefined || name === null) {
          const errorMessage = 'Name is required';
          logJobError('say-hello', job.key, 'VALIDATION_ERROR', errorMessage);

          return job.error('VALIDATION_ERROR', errorMessage);
        }

        // Validate name is not empty (after trimming)
        const trimmedName = name.trim();
        if (trimmedName === '') {
          const errorMessage = 'Name cannot be empty';
          logJobError('say-hello', job.key, 'VALIDATION_ERROR', errorMessage);

          return job.error('VALIDATION_ERROR', errorMessage);
        }

        // Call service to create greeting
        const result = greetingService.createGreeting(name, language);

        // Prepare output variables
        const output: SayHelloOutput = {
          greeting: result.message,
          timestamp: result.timestamp,
        };

        logJobCompleted('say-hello', job.key, output);

        // Complete job successfully
        return job.complete(output);
      } catch (error) {
        // Technical errors create incidents
        logJobFailure('say-hello', job.key, error as Error);
        throw error;
      }
    },
    // Worker configuration
    timeout: 10000, // 10 seconds
    maxJobsToActivate: 5,
    pollInterval: 1000, // 1 second
  });
}
