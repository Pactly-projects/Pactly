/** Shared provider-facing errors, kept in a leaf module so db-layer write
 * helpers can throw them without importing the whole profile service. */
export class NotAProviderError extends Error {
  constructor(message = "This wallet does not own a provider profile.") {
    super(message);
    this.name = "NotAProviderError";
  }
}
