import type { DiscoverSort } from "../lib/discoverFilters";
import type { components, paths } from "./openapi.generated";

type Schemas = components["schemas"];
type Route<P extends keyof paths, M extends keyof paths[P]> = NonNullable<paths[P][M]>;
type JsonResponse<T> = T extends { content: { "application/json": infer Body } } ? Body : never;

export type ApiResult<P extends keyof paths, M extends keyof paths[P] = "get" & keyof paths[P]> =
  Route<P, M> extends { responses: infer Responses }
    ? JsonResponse<Responses[Extract<keyof Responses, 200 | 201 | 202 | 204>]>
    : never;

export type ApiInput<P extends keyof paths, M extends keyof paths[P]> =
  Route<P, M> extends { requestBody?: infer Body } ? JsonResponse<NonNullable<Body>> : never;

export type Money = Schemas["Money"];
export type CategoryWithProviderCount = Schemas["CategoryWithProviderCount"];
export type Category = Pick<CategoryWithProviderCount, "id" | "name" | "slug">;
export type ProviderBreak = Schemas["ProviderBreak"];
export type ProviderProfile = Schemas["ProviderProfileView"];
export type ProviderReview = Schemas["ProviderReviewRow"];
export type ProviderProfileEditInput = Pick<ApiInput<"/me/provider/profile", "put">,
  "title" | "bio" | "languages" | "sessionLengthMinutes" | "location">;
export type ProviderCard = Schemas["ProviderCardView"];
export type CloseProviderDateResponse = ApiResult<"/me/provider/availability/close-date", "post">;
export type ClosedDatesResponse = ApiResult<"/me/provider/closed-dates">;
export type CategoriesResponse = ApiResult<"/categories">;
export type EmptySearchSuggestions = Schemas["EmptySearchSuggestions"];
export type ProvidersResponse = ApiResult<"/providers">;
export type DiscoverSuggestion = Schemas["DiscoverSuggestion"];
export type SuggestResponse = ApiResult<"/providers/suggest">;

export type DiscoverAvailability = "24h" | "week";
/** UI-side values which buildProvidersPath serializes into query parameters. */
export interface DiscoverFiltersParams {
  category?: string;
  q?: string;
  formats?: string[];
  minPrice?: string;
  maxPrice?: string;
  maxDepositBps?: number;
  when?: DiscoverAvailability;
  sort?: DiscoverSort;
}

export type BookingProviderSummary = Schemas["BookingProviderSummary"];
export type IntakeAnswer = Schemas["IntakeAnswer"];
export type HoldSlotResponse = ApiResult<"/bookings/hold", "post">;
export type LockResponse = ApiResult<"/bookings/{id}/lock", "post">;
export type FundResponse = ApiResult<"/bookings/{id}/fund", "post">;
export type SubmitResponse = ApiResult<"/bookings/{id}/submit", "post">;
export type BookingView = Schemas["BookingView"];
export type BookingLifecycle = BookingView["lifecycle"];
export type EscrowLifecycleAction = NonNullable<BookingLifecycle["action"]>;
export type PendingActionKind = BookingView["pendingAction"];
export type ClientBookingListItem = Schemas["ClientBookingListItem"];
export type ProviderBookingListItem = Schemas["ProviderBookingListItem"];
export type BookingListItemBase = Omit<ClientBookingListItem, "provider">;
export type BalanceState = ClientBookingListItem["balanceState"];
export type InPersonBalance = Schemas["InPersonBalanceView"];
export type MyBookingsResponse = ApiResult<"/me/bookings">;
export type ProviderTrustlineStatus = Schemas["ProviderTrustlineStatus"];
export type ProviderBookingsResponse = ApiResult<"/me/provider/bookings">;
export type MyEventsResponse = ApiResult<"/me/events">;
export type EscrowEvent = MyEventsResponse["events"][number];
export type EscrowEventType = EscrowEvent["type"];
export type ActionResponse = ApiResult<"/bookings/{id}/complete", "post">;
export type ReleaseDepositResponse = ApiResult<"/bookings/{id}/release", "post">;
export type OpenDisputeResponse = ApiResult<"/bookings/{id}/dispute", "post">;
export type ResolveDisputeResponse = ApiResult<"/admin/bookings/{id}/resolve", "post">;
export type AdminDisputeListItem = Schemas["AdminDisputeListItem"];
export type DisputeOutcome = ApiInput<"/admin/bookings/{id}/resolve", "post">["outcome"];
export type DisputeReason = Exclude<AdminDisputeListItem["reason"], "unknown">;
export type DisputeOpenerRole = NonNullable<AdminDisputeListItem["openedByRole"]>;
export type AdminDisputesResponse = ApiResult<"/admin/disputes">;
export type BalancePaymentBuildResponse = ApiResult<"/bookings/{id}/balance/pay", "post">;
export type BalancePaymentSubmitResponse = ApiResult<"/bookings/{id}/balance/submit", "post">;

export type QuoteResponse = ApiResult<"/quote">;
export type RateResponse = ApiResult<"/rate">;
export type BankDetails = Schemas["BankDetails"];
export type LocalDepositStatus = Schemas["LocalDepositUiStatus"];
export type LocalDepositView = Schemas["LocalDepositView"];
export type OpenLocalDepositResponse = ApiResult<"/bookings/{id}/deposit/local", "post">;
export type AnchorChallengeResponse = ApiResult<"/bookings/{id}/anchor/challenge", "post">;
export type CashOutLimits = Schemas["CashOutLimitsView"];
export type CashOutBalance = ApiResult<"/me/provider/cash-out/balance">;
export type CashOutStatus = Schemas["CashOutStatusLabel"];
export type CashOutView = Schemas["CashOutView"];
export type CashOutsResponse = ApiResult<"/me/provider/cash-outs">;
export type StartCashOutResponse = ApiResult<"/me/provider/cash-out", "post">;

export type ProviderApplication = Schemas["ProviderApplicationView"];
export type ProviderApplicationState = ProviderApplication["state"];
export type AdminProviderApplication = Schemas["AdminProviderApplicationView"];
export type ProviderApplicationInput = ApiInput<"/me/provider/application", "post">;
export type DepositPreviewInput = ApiInput<"/me/provider/application/deposit-preview", "post">;
export type DepositPreviewResponse = ApiResult<"/me/provider/application/deposit-preview", "post">;
export type OwnProviderApplicationResponse = ApiResult<"/me/provider/application">;
export type AdminApplicationsResponse = ApiResult<"/admin/applications">;
export type ProviderApplicationOutcome = ApiInput<"/admin/applications/{id}/decide", "post">["outcome"];

export type SaveShopResponse = ApiResult<"/providers/{id}/save", "post">;
export type UnsaveShopResponse = ApiResult<"/providers/{id}/save", "delete">;
export type IsShopSavedResponse = ApiResult<"/providers/{id}/saved">;
export type SavedShop = Schemas["SavedShopListItem"];
export type SavedShopItem = SavedShop;
export type SavedShopProvider = SavedShop["provider"];
export type SavedShopsResponse = ApiResult<"/me/saved-shops">;
export type ShopReportSubmitResponse = ApiResult<"/providers/{id}/report", "post">;
export type ShopReportListItem = Schemas["ShopReportListItem"];
export type ShopReport = ShopReportListItem;
export type ShopReportsListResponse = ApiResult<"/admin/shop-reports">;
export type ProofResponse = ApiResult<"/proof/{id}">;
export type ProofShop = ProofResponse["shop"];
export type DepositWeekTotals = Schemas["DepositWeekTotals"];
export type VerifiedSessionBooking = Schemas["VerifiedSessionBookingView"];
export type VerifiedSessionsResponse = ApiResult<"/me/provider/verified-sessions">;
