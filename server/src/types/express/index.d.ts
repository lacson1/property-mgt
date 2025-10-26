// This declaration file allows us to attach the user object to the Express Request type.
// It is referenced in tsconfig.json's typeRoots.

declare global {
  namespace Express {
    interface Request {
      user?: any;
    }
  }
}

// Export something to make it a module.
export {};
