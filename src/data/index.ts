import { DexieBoardRepository } from './dexie-repository';
import type { BoardRepository } from './repository';

let repository: BoardRepository | undefined;

/** Browser only. Once accounts exist, signed-in users get the cloud repository here. */
export const getRepository = (): BoardRepository => (repository ??= new DexieBoardRepository());
