export interface BufferChannel {
  id: string;
  name: string;
  service: string;
}

export interface BufferPublishPostResult {
  id: string;
  text: string;
  dueAt?: string | null;
  status?: string | null;
}

const BUFFER_GRAPHQL_ENDPOINT = "https://api.buffer.com";

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function isRetryableStatus(status: number): boolean {
  return status === 429 || status === 502 || status === 503 || status === 504;
}

async function bufferGraphql<T = any>(
  token: string,
  query: string,
  variables: Record<string, unknown> = {}
): Promise<T> {
  if (!token || !token.trim()) {
    throw new Error("Buffer API token (AMORDER) is not configured.");
  }

  const maxAttempts = 3;
  let lastError: Error | null = null;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const response = await fetch(BUFFER_GRAPHQL_ENDPOINT, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token.trim()}`,
        },
        body: JSON.stringify({ query, variables }),
        signal: AbortSignal.timeout(30_000),
      });

      const payload = (await response.json().catch(() => ({}))) as {
        data?: T;
        errors?: Array<{ message?: string }>;
      };

      if (!response.ok) {
        const msg = `Buffer API request failed (${response.status}): ${
          payload?.errors?.[0]?.message || response.statusText
        }`;
        if (isRetryableStatus(response.status) && attempt < maxAttempts) {
          const retryAfterSec = Number(response.headers.get("Retry-After") || "0");
          const waitMs =
            retryAfterSec > 0 ? retryAfterSec * 1000 : attempt * 2500 + Math.floor(Math.random() * 600);
          await sleep(waitMs);
          continue;
        }
        throw new Error(msg);
      }

      if (Array.isArray(payload.errors) && payload.errors.length > 0) {
        throw new Error(payload.errors.map((e) => e.message || "GraphQL error").join("; "));
      }

      if (!payload.data) {
        throw new Error("Buffer API returned empty data payload.");
      }

      return payload.data;
    } catch (err: any) {
      lastError = err instanceof Error ? err : new Error(String(err));
      const isNetworkOrTimeout =
        lastError.name === "TimeoutError" ||
        lastError.name === "AbortError" ||
        /fetch failed|network|ECONNRESET|ETIMEDOUT/i.test(lastError.message);

      if (isNetworkOrTimeout && attempt < maxAttempts) {
        await sleep(attempt * 2500 + Math.floor(Math.random() * 600));
        continue;
      }
      throw lastError;
    }
  }

  throw lastError || new Error("Buffer GraphQL request failed after retries.");
}

export async function listConnectedInstagramChannels(token: string): Promise<BufferChannel[]> {
  const orgData = await bufferGraphql<{
    account?: { organizations?: Array<{ id: string; name?: string }> };
  }>(
    token,
    `query GetOrganizations {
      account {
        organizations {
          id
          name
        }
      }
    }`
  );

  const organizations = orgData.account?.organizations ?? [];
  if (organizations.length === 0) {
    throw new Error("No Buffer organizations found for the configured AMORDER API token.");
  }

  const allChannels: BufferChannel[] = [];
  for (const org of organizations) {
    const channelData = await bufferGraphql<{ channels?: BufferChannel[] }>(
      token,
      `query GetChannels($orgId: OrganizationId!) {
        channels(input: { organizationId: $orgId }) {
          id
          name
          service
        }
      }`,
      { orgId: org.id }
    );
    for (const ch of channelData.channels ?? []) {
      allChannels.push(ch);
    }
  }

  return allChannels.filter(
    (ch) => String(ch.service || "").toLowerCase() === "instagram"
  );
}

export async function resolveInstagramChannelWithOrg(
  token: string,
  preferredHandle = "arcstudio91"
): Promise<BufferChannel & { organizationId: string }> {
  const orgData = await bufferGraphql<{
    account?: { organizations?: Array<{ id: string; name?: string }> };
  }>(
    token,
    `query GetOrganizations {
      account {
        organizations {
          id
          name
        }
      }
    }`
  );

  const organizations = orgData.account?.organizations ?? [];
  if (organizations.length === 0) {
    throw new Error("No Buffer organizations found for the configured AMORDER API token.");
  }

  const allChannels: Array<BufferChannel & { organizationId: string }> = [];
  for (const org of organizations) {
    const channelData = await bufferGraphql<{ channels?: BufferChannel[] }>(
      token,
      `query GetChannels($orgId: OrganizationId!) {
        channels(input: { organizationId: $orgId }) {
          id
          name
          service
        }
      }`,
      { orgId: org.id }
    );
    for (const ch of channelData.channels ?? []) {
      allChannels.push({ ...ch, organizationId: org.id });
    }
  }

  const igChannels = allChannels.filter(
    (ch) => String(ch.service || "").toLowerCase() === "instagram"
  );
  if (igChannels.length === 0) {
    throw new Error("No Instagram channel is connected in Buffer for this AMORDER token.");
  }

  const normalizedTarget = preferredHandle.replace(/^@/, "").trim().toLowerCase();
  const exactMatch = igChannels.find((ch) =>
    ch.name.replace(/^@/, "").trim().toLowerCase().includes(normalizedTarget)
  );

  return exactMatch || igChannels[0];
}

export async function listRecentChannelPosts(
  token: string,
  organizationId: string,
  channelId: string
): Promise<Array<{ id: string; text: string; status?: string | null; dueAt?: string | null; createdAt?: string | null }>> {
  const data = await bufferGraphql<{
    posts?: {
      edges?: Array<{
        node?: {
          id: string;
          text: string;
          status?: string | null;
          dueAt?: string | null;
          createdAt?: string | null;
        };
      }>;
    };
  }>(
    token,
    `query GetRecentChannelPosts($orgId: OrganizationId!, $channelIds: [ChannelId!]) {
      posts(
        input: {
          organizationId: $orgId
          filter: { channelIds: $channelIds }
          sort: [{ field: createdAt, direction: desc }]
        }
        first: 10
      ) {
        edges {
          node {
            id
            text
            status
            dueAt
            createdAt
          }
        }
      }
    }`,
    { orgId: organizationId, channelIds: [channelId] }
  );

  return (data.posts?.edges ?? [])
    .map((e) => e.node)
    .filter((n): n is NonNullable<typeof n> => Boolean(n));
}

export async function resolveInstagramChannel(
  token: string,
  preferredHandle = "arcstudio91"
): Promise<BufferChannel> {
  const resolved = await resolveInstagramChannelWithOrg(token, preferredHandle);
  return { id: resolved.id, name: resolved.name, service: resolved.service };
}

export type BufferQueueMode = "addToQueue" | "shareNow";

export async function publishInstagramSinglePost(params: {
  token: string;
  channelId: string;
  text: string;
  imageUrl: string;
  altText: string;
  mode?: BufferQueueMode;
}): Promise<BufferPublishPostResult> {
  const mutation = `mutation CreateInstagramSinglePost($input: CreatePostInput!) {
    createPost(input: $input) {
      __typename
      ... on PostActionSuccess {
        post {
          id
          text
          dueAt
          status
        }
      }
      ... on MutationError {
        message
      }
    }
  }`;

  const data = await bufferGraphql<{ createPost: any }>(params.token, mutation, {
    input: {
      channelId: params.channelId,
      text: params.text,
      schedulingType: "automatic",
      mode: params.mode ?? "addToQueue",
      needsApproval: false,
      assets: [
        {
          image: {
            url: params.imageUrl,
            metadata: { altText: params.altText },
          },
        },
      ],
      metadata: {
        instagram: {
          type: "post",
          shouldShareToFeed: true,
          isAiGenerated: true,
        },
      },
    },
  });

  const result = data.createPost;
  if (result?.__typename === "MutationError" || result?.message || !result?.post?.id) {
    throw new Error(
      `Buffer Single Post error (${result?.__typename || "Unknown"}): ${
        result?.message || JSON.stringify(result)
      }`
    );
  }
  return result.post;
}

export async function publishInstagramCarousel(params: {
  token: string;
  channelId: string;
  text: string;
  slides: Array<{ imageUrl: string; altText: string }>;
  mode?: BufferQueueMode;
}): Promise<BufferPublishPostResult> {
  const mutation = `mutation CreateInstagramCarousel($input: CreatePostInput!) {
    createPost(input: $input) {
      __typename
      ... on PostActionSuccess {
        post {
          id
          text
          dueAt
          status
        }
      }
      ... on MutationError {
        message
      }
    }
  }`;

  const data = await bufferGraphql<{ createPost: any }>(params.token, mutation, {
    input: {
      channelId: params.channelId,
      text: params.text,
      schedulingType: "automatic",
      mode: params.mode ?? "addToQueue",
      needsApproval: false,
      assets: params.slides.map((s) => ({
        image: {
          url: s.imageUrl,
          metadata: { altText: s.altText },
        },
      })),
      metadata: {
        instagram: {
          // Buffer's Instagram API requires type: "post" (with multiple image assets) for Carousels
          type: "post",
          shouldShareToFeed: true,
          isAiGenerated: true,
        },
      },
    },
  });

  const result = data.createPost;
  if (result?.__typename === "MutationError" || result?.message || !result?.post?.id) {
    throw new Error(
      `Buffer Carousel error (${result?.__typename || "Unknown"}): ${
        result?.message || JSON.stringify(result)
      }`
    );
  }
  return result.post;
}

export async function publishInstagramReel(params: {
  token: string;
  channelId: string;
  text: string;
  videoUrl: string;
  mode?: BufferQueueMode;
}): Promise<BufferPublishPostResult> {
  const mutation = `mutation CreateInstagramReel($input: CreatePostInput!) {
    createPost(input: $input) {
      __typename
      ... on PostActionSuccess {
        post {
          id
          text
          dueAt
          status
        }
      }
      ... on MutationError {
        message
      }
    }
  }`;

  const data = await bufferGraphql<{ createPost: any }>(params.token, mutation, {
    input: {
      channelId: params.channelId,
      text: params.text,
      schedulingType: "automatic",
      mode: params.mode ?? "addToQueue",
      needsApproval: false,
      assets: [
        {
          video: {
            url: params.videoUrl,
            metadata: {
              thumbnailOffset: 1500,
            },
          },
        },
      ],
      metadata: {
        instagram: {
          type: "reel",
          shouldShareToFeed: true,
          isAiGenerated: true,
        },
      },
    },
  });

  const result = data.createPost;
  if (result?.__typename === "MutationError" || result?.message || !result?.post?.id) {
    throw new Error(
      `Buffer Reel error (${result?.__typename || "Unknown"}): ${
        result?.message || JSON.stringify(result)
      }`
    );
  }
  return result.post;
}

export async function inspectBufferPostSchema(token: string): Promise<Record<string, unknown>> {
  return bufferGraphql<Record<string, unknown>>(
    token,
    `query InspectBufferPostTypes {
      createPostInput: __type(name: "CreatePostInput") {
        inputFields {
          name
          defaultValue
          type {
            name
            kind
            ofType {
              name
              kind
              ofType {
                name
                kind
                ofType {
                  name
                  kind
                  inputFields {
                    name
                    type { name kind ofType { name kind } }
                  }
                }
              }
            }
          }
        }
      }
      instagramMeta: __type(name: "InstagramPostMetadataInput") {
        inputFields {
          name
          defaultValue
          type { name kind ofType { name kind } }
        }
      }
      postTypeEnum: __type(name: "PostType") {
        enumValues { name }
      }
      shareModeEnum: __type(name: "ShareMode") {
        enumValues { name }
      }
      schedulingTypeEnum: __type(name: "SchedulingType") {
        enumValues { name }
      }
      imageMeta: __type(name: "ImageMetadataInput") {
        inputFields {
          name
          type { name kind ofType { name kind } }
        }
      }
      videoMeta: __type(name: "VideoMetadataInput") {
        inputFields {
          name
          type { name kind ofType { name kind } }
        }
      }
    }`
  );
}
