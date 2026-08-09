/**
 * Circle Agent Marketplace — service discovery.
 *
 * The discovery endpoint is public / keyless:
 *   GET https://api.circle.com/v2/x402/discovery/resources
 * Marketplace: https://agents.circle.com/services
 *
 * TODO (wire once ready):
 *   Fetch the resource list and pick the best match for `query`,
 *   returning the chosen service's URL for the nanopayment step.
 */
export async function discoverService(
  query: string
): Promise<{ serviceUrl: string } | null> {
  void query;
  throw new Error(
    "discoverService() not implemented yet — call the Circle x402 discovery endpoint after setup."
  );
}
