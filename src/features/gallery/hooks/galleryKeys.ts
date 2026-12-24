// All gallery query keys in one place, so invalidating ['gallery'] clears everything
export const galleryKeys = {
  all: ['gallery'] as const,
  lists: () => [...galleryKeys.all, 'list'] as const,
  list: (page: number, size: number) => [...galleryKeys.lists(), { page, size }] as const,
  details: () => [...galleryKeys.all, 'detail'] as const,
  detail: (id: number) => [...galleryKeys.details(), id] as const,
  // The logged-in couple's own post, with waiting and rejected content
  couplePost: () => [...galleryKeys.all, 'couple-post'] as const,
}
