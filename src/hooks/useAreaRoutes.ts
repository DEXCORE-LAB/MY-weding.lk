import { useMatch } from 'react-router'
import { ROUTES } from '../constants/routes'

type Id = string | number

type AreaRoutes = {
  inCouple: boolean
  vendors: string
  vendorDetail: (id: Id) => string
  forum: string
  forumThread: (id: Id) => string
  forumMyPosts: string
  gallery: string
  galleryPost: (postId: Id) => string
}

// Links for pages shown both publicly and inside /couple
export function useAreaRoutes(): AreaRoutes {
  const inCouple = useMatch(`${ROUTES.COUPLE}/*`) !== null

  if (inCouple) {
    return {
      inCouple,
      vendors: ROUTES.COUPLE_VENDORS,
      vendorDetail: ROUTES.coupleVendorDetail,
      forum: ROUTES.COUPLE_FORUM,
      forumThread: ROUTES.coupleForumThread,
      forumMyPosts: ROUTES.COUPLE_FORUM_MY_POSTS,
      gallery: ROUTES.COUPLE_GALLERY,
      galleryPost: ROUTES.coupleGalleryPost,
    }
  }

  return {
    inCouple,
    vendors: ROUTES.VENDORS,
    vendorDetail: ROUTES.vendorDetail,
    forum: ROUTES.FORUM,
    forumThread: ROUTES.forumThread,
    forumMyPosts: ROUTES.FORUM_MY_POSTS,
    gallery: ROUTES.GALLERY,
    galleryPost: ROUTES.galleryPost,
  }
}
