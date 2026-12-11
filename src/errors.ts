import assert from "node:assert";

export function htmlStructChanged(dest: string): never {
    const msg = `fail to extract ${dest} from page, need to update used CSS selector`
    throw new assert.AssertionError({message: msg});
}

export class NotImplementedError extends TypeError {}

export function notImpl(msg: string): never {
    throw new NotImplementedError(msg);
}

export class NotFoundError extends Error {
    constructor(message = 'failed to find such a song') {
        super(message);
        this.name = 'NotFoundError';
    }
}

export function notFound(): never {
    throw new NotFoundError();
}
