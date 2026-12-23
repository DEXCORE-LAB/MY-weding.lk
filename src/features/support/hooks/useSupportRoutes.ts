import { useMatch } from 'react-router'
import { ROUTES } from '../../../constants/routes'

// Links for the support pages, shown inside both /couple and /vendor
export function useSupportRoutes() {
  const inVendor = useMatch(`${ROUTES.VENDOR}/*`) !== null
  return inVendor
    ? { inVendor, list: ROUTES.VENDOR_SUPPORT, ticket: ROUTES.vendorSupportTicket }
    : { inVendor, list: ROUTES.COUPLE_SUPPORT, ticket: ROUTES.coupleSupportTicket }
}
