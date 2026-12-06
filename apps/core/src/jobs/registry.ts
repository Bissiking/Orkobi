import { PluginManager } from '../plugins/manager.js';
import type { PlatformTransaction } from '@orkobi/database';
import { Inject, Injectable } from '@nestjs/common';
import type { TaskExecution } from './service.js';

export type TaskHandler = (execution: TaskExecution) => Promise<void>;
/** Seulement les modules officiels compilés avec le Core ; aucun import arbitraire. */
@Injectable()
export class JobRegistry {
  constructor(@Inject(PluginManager) private readonly plugins: PluginManager) {}

  async has(moduleId: string, task: string, repo: PlatformTransaction) {
    return this.plugins.taskAvailable(repo, moduleId, task);
  }
  get(moduleId: string, task: string) {
    return async (execution: TaskExecution) => {
      await this.plugins.invoke(
        execution.context,
        moduleId,
        task,
        {},
        execution.signal,
        execution.id,
        execution.idempotencyKey,
      );
    };
  }
}
