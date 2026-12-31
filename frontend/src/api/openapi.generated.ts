export interface paths {
    "/embed/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["getEmbedById"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/seo/provider/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["getSeoProviderById"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/seo/sitemap.xml": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["getSeoSitemap.xml"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/seo/robots.txt": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["getSeoRobots.txt"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/health": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["getHealth"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/ready": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["getReady"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/readiness": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["getReadiness"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/metrics": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["getMetrics"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/auth/challenge": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["postAuthChallenge"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/auth/verify": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["postAuthVerify"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/auth/passkey/register/options": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["postAuthPasskeyRegisterOptions"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/auth/passkey/register/verify": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["postAuthPasskeyRegisterVerify"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/auth/passkey/login/options": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["postAuthPasskeyLoginOptions"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/auth/passkey/login/verify": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["postAuthPasskeyLoginVerify"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/auth/passkey-kit/config": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["getAuthPasskeyKitConfig"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/auth/passkey-kit/submit": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["postAuthPasskeyKitSubmit"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/auth/passkey-kit/session/options": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["postAuthPasskeyKitSessionOptions"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/auth/passkey-kit/session/verify": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["postAuthPasskeyKitSessionVerify"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/auth/renew": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["postAuthRenew"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/auth/sign-out": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["postAuthSignOut"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/me/sessions": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["getMeSessions"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/me/sessions/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete: operations["deleteMeSessionsById"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/auth/assertion/options": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["postAuthAssertionOptions"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/auth/assertion/verify": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["postAuthAssertionVerify"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/me/provider/embed-origins": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["getMeProviderEmbedOrigins"];
        put?: never;
        post: operations["postMeProviderEmbedOrigins"];
        delete: operations["deleteMeProviderEmbedOrigins"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/me/account": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["getMeAccount"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/me/account/return": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["postMeAccountReturn"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/me/account/return/{id}/submit": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["postMeAccountReturnByIdSubmit"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/me/sign": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["postMeSign"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/rate": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["getRate"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/categories": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["getCategories"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/proof/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["getProofById"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/providers": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["getProviders"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/providers/suggest": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["getProvidersSuggest"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/providers/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["getProvidersById"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/quote": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["getQuote"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/me/provider": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["getMeProvider"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/me/provider/rules": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put: operations["putMeProviderRules"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/me/provider/verified-sessions": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["getMeProviderVerifiedSessions"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/me/provider/deposit-week-totals": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["getMeProviderDepositWeekTotals"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/me/provider/ledger": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["getMeProviderLedger"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/me/provider/pause": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put: operations["putMeProviderPause"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/me/provider/breaks": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put: operations["putMeProviderBreaks"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/me/provider/timezone": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put: operations["putMeProviderTimezone"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/me/provider/availability": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put: operations["putMeProviderAvailability"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/me/provider/profile": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put: operations["putMeProviderProfile"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/me/provider/availability/close-date": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["postMeProviderAvailabilityCloseDate"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/me/provider/closed-dates": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["getMeProviderClosedDates"];
        put?: never;
        post: operations["postMeProviderClosedDates"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/me/provider/closed-dates/{date}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put: operations["putMeProviderClosedDatesByDate"];
        post?: never;
        delete: operations["deleteMeProviderClosedDatesByDate"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/me/provider/availability/closed": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["getMeProviderAvailabilityClosed"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/me/provider/availability/closed/{date}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put: operations["putMeProviderAvailabilityClosedByDate"];
        post?: never;
        delete: operations["deleteMeProviderAvailabilityClosedByDate"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/me/provider/application": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["getMeProviderApplication"];
        put: operations["putMeProviderApplication"];
        post: operations["postMeProviderApplication"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/me/provider/application/deposit-preview": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["postMeProviderApplicationDepositPreview"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/bookings/hold": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["postBookingsHold"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/bookings/series/hold": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["postBookingsSeriesHold"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/bookings/series/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["getBookingsSeriesById"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/bookings/series/{id}/end/preview": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["getBookingsSeriesByIdEndPreview"];
        put?: never;
        post: operations["postBookingsSeriesByIdEndPreview"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/bookings/series/{id}/end": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["postBookingsSeriesByIdEnd"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/bookings/series/{id}/lock": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["postBookingsSeriesByIdLock"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/bookings/{id}/reschedule": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["postBookingsByIdReschedule"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/bookings/{id}/hold": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete: operations["deleteBookingsByIdHold"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/bookings/{id}/lock": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["postBookingsByIdLock"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/bookings/{id}/fund": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["postBookingsByIdFund"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/bookings/{id}/submit": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["postBookingsByIdSubmit"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/bookings/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["getBookingsById"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/bookings/{id}/review": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["postBookingsByIdReview"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/reviews/{id}/reply": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["postReviewsByIdReply"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/reviews/{id}/report": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["postReviewsByIdReport"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/bookings/{id}/silence-reminder": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["postBookingsByIdSilenceReminder"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/bookings/{id}/reconcile": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["postBookingsByIdReconcile"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/bookings/{id}/ics": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["getBookingsByIdIcs"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/bookings/{id}/anchor/challenge": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["postBookingsByIdAnchorChallenge"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/bookings/{id}/anchor/verify": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["postBookingsByIdAnchorVerify"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/bookings/{id}/deposit/local": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["getBookingsByIdDepositLocal"];
        put?: never;
        post: operations["postBookingsByIdDepositLocal"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/bookings/{id}/deposit/local/interactive": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["postBookingsByIdDepositLocalInteractive"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/bookings/{id}/deposit/local/retry": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["postBookingsByIdDepositLocalRetry"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/bookings/{id}/deposit/local/trustline": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["postBookingsByIdDepositLocalTrustline"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/bookings/{id}/deposit/local/simulate": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["postBookingsByIdDepositLocalSimulate"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/bookings/{id}/deposit/local/identity": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["getBookingsByIdDepositLocalIdentity"];
        put?: never;
        post: operations["postBookingsByIdDepositLocalIdentity"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/me/bookings": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["getMeBookings"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/me/events": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["getMeEvents"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/me/stream": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["getMeStream"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/bookings/{id}/stream": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["getBookingsByIdStream"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/me/notifications/preferences": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["getMeNotificationsPreferences"];
        put: operations["putMeNotificationsPreferences"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/me/notification-preferences": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["getMeNotificationPreferences"];
        put: operations["putMeNotificationPreferences"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/notifications/unsubscribe": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["getNotificationsUnsubscribe"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/me/provider/bookings/export": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["getMeProviderBookingsExport"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/me/provider/staff": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["getMeProviderStaff"];
        put?: never;
        post: operations["postMeProviderStaff"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/me/provider/staff/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch: operations["patchMeProviderStaffById"];
        trace?: never;
    };
    "/me/provider/staff/{id}/availability": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put: operations["putMeProviderStaffByIdAvailability"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/me/staff/bookings": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["getMeStaffBookings"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/me/provider/bookings": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["getMeProviderBookings"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/me/provider/anchor/challenge": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["postMeProviderAnchorChallenge"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/me/provider/anchor/verify": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["postMeProviderAnchorVerify"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/me/provider/cash-out/balance": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["getMeProviderCashOutBalance"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/me/provider/cash-outs": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["getMeProviderCashOuts"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/me/provider/cash-out": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["postMeProviderCashOut"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/me/provider/cash-out/identity": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["getMeProviderCashOutIdentity"];
        put?: never;
        post: operations["postMeProviderCashOutIdentity"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/me/provider/cash-out/{id}/submit": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["postMeProviderCashOutByIdSubmit"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/me/provider/cash-out/{id}/resume": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["postMeProviderCashOutByIdResume"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/me/provider/cash-out/{id}/cancel": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["postMeProviderCashOutByIdCancel"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/me/provider/cash-out/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["getMeProviderCashOutById"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/me/provider/cash-out/{id}/reconcile": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["postMeProviderCashOutByIdReconcile"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/me/provider/cash-out/{id}/check": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["postMeProviderCashOutByIdCheck"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/bookings/{id}/complete": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["postBookingsByIdComplete"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/bookings/{id}/decline": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["postBookingsByIdDecline"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/bookings/{id}/approve": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["postBookingsByIdApprove"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/bookings/{id}/release": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["postBookingsByIdRelease"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/bookings/{id}/dispute": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["postBookingsByIdDispute"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/admin/bookings/{id}/resolve": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["postAdminBookingsByIdResolve"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/admin/disputes": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["getAdminDisputes"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/admin/escrow-anomalies": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["getAdminEscrowAnomalies"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/admin/escrow-anomalies/{id}/acknowledge": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["postAdminEscrowAnomaliesByIdAcknowledge"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/admin/bookings/conflicts": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["getAdminBookingsConflicts"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/admin/applications": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["getAdminApplications"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/admin/audit": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["getAdminAudit"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/admin/operations": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["getAdminOperations"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/admin/operations/bookings/{id}/reconcile": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["postAdminOperationsBookingsByIdReconcile"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/admin/operations/bookings/{id}/recheck-submission": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["postAdminOperationsBookingsByIdRecheckSubmission"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/admin/operations/bookings/{id}/release-hold": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["postAdminOperationsBookingsByIdReleaseHold"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/admin/operations/anomalies/{id}/acknowledge": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["postAdminOperationsAnomaliesByIdAcknowledge"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/admin/balance-payments/duplicates": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["getAdminBalancePaymentsDuplicates"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/admin/audit/head": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["getAdminAuditHead"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/admin/bookings/{id}/audit": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["getAdminBookingsByIdAudit"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/bookings/{id}/audit": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["getBookingsByIdAudit"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/admin/jobs": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["getAdminJobs"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/admin/applications/{id}/decide": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["postAdminApplicationsByIdDecide"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/admin/applications/{id}/note": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put: operations["putAdminApplicationsByIdNote"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/admin/review-reports": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["getAdminReviewReports"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/admin/reviews/{id}/hide": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["postAdminReviewsByIdHide"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/admin/reviews/{id}/unhide": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["postAdminReviewsByIdUnhide"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/admin/providers/{id}/suspend": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["postAdminProvidersByIdSuspend"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/admin/providers/{id}/unsuspend": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["postAdminProvidersByIdUnsuspend"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/bookings/{id}/balance/pay": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["postBookingsByIdBalancePay"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/bookings/{id}/balance/reconcile": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["postBookingsByIdBalanceReconcile"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/bookings/{id}/balance/check": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["postBookingsByIdBalanceCheck"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/bookings/{id}/balance/submit": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["postBookingsByIdBalanceSubmit"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/bookings/{id}/balance/swap": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["postBookingsByIdBalanceSwap"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/bookings/{id}/balance/swap/convertible-assets": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["getBookingsByIdBalanceSwapConvertibleAssets"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/bookings/{id}/balance/swap/submit": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["postBookingsByIdBalanceSwapSubmit"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/bookings/{id}/balance/mark-cash": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["postBookingsByIdBalanceMarkCash"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/bookings/{id}/intake": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put: operations["putBookingsByIdIntake"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/bookings/{id}/balance/in-person/correct": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["postBookingsByIdBalanceInPersonCorrect"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/bookings/{id}/arrived": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["postBookingsByIdArrived"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/admin/categories": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["postAdminCategories"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/admin/categories/{id}/visibility": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch: operations["patchAdminCategoriesByIdVisibility"];
        trace?: never;
    };
    "/providers/{id}/report": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["postProvidersByIdReport"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/providers/{id}/save": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["postProvidersByIdSave"];
        delete: operations["deleteProvidersByIdSave"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/providers/{id}/saved": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["getProvidersByIdSaved"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/me/saved-shops": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["getMeSavedShops"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/admin/shop-reports": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["getAdminShopReports"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/bookings/{id}/note": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["getBookingsByIdNote"];
        put?: never;
        post: operations["postBookingsByIdNote"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/bookings/{id}/late-note": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["getBookingsByIdLateNote"];
        put?: never;
        post: operations["postBookingsByIdLateNote"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/providers/{id}/waitlist": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["getProvidersByIdWaitlist"];
        put?: never;
        post: operations["postProvidersByIdWaitlist"];
        delete: operations["deleteProvidersByIdWaitlist"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/me/waitlist": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["getMeWaitlist"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/me/provider/waitlist": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["getMeProviderWaitlist"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/bookings/{id}/personal-data": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete: operations["deleteBookingsByIdPersonalData"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/me/email/verification": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["postMeEmailVerification"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/email/verify": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["getEmailVerify"];
        put?: never;
        post: operations["postEmailVerify"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/email/unsubscribe": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["getEmailUnsubscribe"];
        put?: never;
        post: operations["postEmailUnsubscribe"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/webhooks/email": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["postWebhooksEmail"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/webhooks/email/bounce": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["postWebhooksEmailBounce"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/webhooks/email/complaint": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["postWebhooksEmailComplaint"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/me/email/notices": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["getMeEmailNotices"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/me/email/notices/{id}/ack": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["postMeEmailNoticesByIdAck"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
}
export type webhooks = Record<string, never>;
export interface components {
    schemas: {
        RegistrationOptionsResult: {
            registrationId: string;
            options: {
                rp: {
                    id?: string;
                    name: string;
                };
                user: {
                    id: string;
                    name: string;
                    displayName: string;
                };
                challenge: string;
                pubKeyCredParams: {
                    alg: number;
                    /** @constant */
                    type: "public-key";
                }[];
                timeout?: number;
                excludeCredentials?: {
                    id: string;
                    transports?: string[];
                    type: string;
                }[];
                authenticatorSelection?: {
                    authenticatorAttachment?: "cross-platform" | "platform";
                    requireResidentKey?: boolean;
                    residentKey?: "discouraged" | "preferred" | "required";
                    userVerification?: "discouraged" | "preferred" | "required";
                };
                hints?: ("hybrid" | "security-key" | "client-device")[];
                attestation?: "direct" | "enterprise" | "indirect" | "none";
                attestationFormats?: ("none" | "fido-u2f" | "packed" | "android-safetynet" | "android-key" | "tpm" | "apple")[];
                extensions?: {
                    appid?: string;
                    credProps?: boolean;
                    hmacCreateSecret?: boolean;
                    minPinLength?: boolean;
                    prf?: {
                        eval?: {
                            first: {
                                byteLength: number;
                                /** @constant */
                                "__@toStringTag@835": "ArrayBuffer";
                            } | {
                                buffer: {
                                    byteLength: number;
                                    /** @constant */
                                    "__@toStringTag@835": "ArrayBuffer";
                                } | {
                                    byteLength: number;
                                    /** @constant */
                                    "__@toStringTag@835": "SharedArrayBuffer";
                                };
                                byteLength: number;
                                byteOffset: number;
                            };
                            second?: {
                                byteLength: number;
                                /** @constant */
                                "__@toStringTag@835": "ArrayBuffer";
                            } | {
                                buffer: {
                                    byteLength: number;
                                    /** @constant */
                                    "__@toStringTag@835": "ArrayBuffer";
                                } | {
                                    byteLength: number;
                                    /** @constant */
                                    "__@toStringTag@835": "SharedArrayBuffer";
                                };
                                byteLength: number;
                                byteOffset: number;
                            };
                        };
                        evalByCredential?: {
                            [key: string]: {
                                first: {
                                    byteLength: number;
                                    /** @constant */
                                    "__@toStringTag@835": "ArrayBuffer";
                                } | {
                                    buffer: {
                                        byteLength: number;
                                        /** @constant */
                                        "__@toStringTag@835": "ArrayBuffer";
                                    } | {
                                        byteLength: number;
                                        /** @constant */
                                        "__@toStringTag@835": "SharedArrayBuffer";
                                    };
                                    byteLength: number;
                                    byteOffset: number;
                                };
                                second?: {
                                    byteLength: number;
                                    /** @constant */
                                    "__@toStringTag@835": "ArrayBuffer";
                                } | {
                                    buffer: {
                                        byteLength: number;
                                        /** @constant */
                                        "__@toStringTag@835": "ArrayBuffer";
                                    } | {
                                        byteLength: number;
                                        /** @constant */
                                        "__@toStringTag@835": "SharedArrayBuffer";
                                    };
                                    byteLength: number;
                                    byteOffset: number;
                                };
                            };
                        };
                    };
                };
            };
        };
        LoginOptionsResult: {
            loginId: string;
            options: {
                challenge: string;
                timeout?: number;
                rpId?: string;
                allowCredentials?: {
                    id: string;
                    transports?: string[];
                    type: string;
                }[];
                userVerification?: "discouraged" | "preferred" | "required";
                hints?: ("hybrid" | "security-key" | "client-device")[];
                extensions?: {
                    appid?: string;
                    credProps?: boolean;
                    hmacCreateSecret?: boolean;
                    minPinLength?: boolean;
                    prf?: {
                        eval?: {
                            first: {
                                byteLength: number;
                                /** @constant */
                                "__@toStringTag@835": "ArrayBuffer";
                            } | {
                                buffer: {
                                    byteLength: number;
                                    /** @constant */
                                    "__@toStringTag@835": "ArrayBuffer";
                                } | {
                                    byteLength: number;
                                    /** @constant */
                                    "__@toStringTag@835": "SharedArrayBuffer";
                                };
                                byteLength: number;
                                byteOffset: number;
                            };
                            second?: {
                                byteLength: number;
                                /** @constant */
                                "__@toStringTag@835": "ArrayBuffer";
                            } | {
                                buffer: {
                                    byteLength: number;
                                    /** @constant */
                                    "__@toStringTag@835": "ArrayBuffer";
                                } | {
                                    byteLength: number;
                                    /** @constant */
                                    "__@toStringTag@835": "SharedArrayBuffer";
                                };
                                byteLength: number;
                                byteOffset: number;
                            };
                        };
                        evalByCredential?: {
                            [key: string]: {
                                first: {
                                    byteLength: number;
                                    /** @constant */
                                    "__@toStringTag@835": "ArrayBuffer";
                                } | {
                                    buffer: {
                                        byteLength: number;
                                        /** @constant */
                                        "__@toStringTag@835": "ArrayBuffer";
                                    } | {
                                        byteLength: number;
                                        /** @constant */
                                        "__@toStringTag@835": "SharedArrayBuffer";
                                    };
                                    byteLength: number;
                                    byteOffset: number;
                                };
                                second?: {
                                    byteLength: number;
                                    /** @constant */
                                    "__@toStringTag@835": "ArrayBuffer";
                                } | {
                                    buffer: {
                                        byteLength: number;
                                        /** @constant */
                                        "__@toStringTag@835": "ArrayBuffer";
                                    } | {
                                        byteLength: number;
                                        /** @constant */
                                        "__@toStringTag@835": "SharedArrayBuffer";
                                    };
                                    byteLength: number;
                                    byteOffset: number;
                                };
                            };
                        };
                    };
                };
            };
        };
        SessionView: {
            id: string;
            device: string;
            createdAt: number;
            lastSeenAt: number;
            revokedAt: null | number;
            current: boolean;
        };
        MoneyAssertionOptionsResult: {
            assertionId: string;
            options: {
                challenge: string;
                timeout?: number;
                rpId?: string;
                allowCredentials?: {
                    id: string;
                    transports?: string[];
                    type: string;
                }[];
                userVerification?: "discouraged" | "preferred" | "required";
                hints?: ("hybrid" | "security-key" | "client-device")[];
                extensions?: {
                    appid?: string;
                    credProps?: boolean;
                    hmacCreateSecret?: boolean;
                    minPinLength?: boolean;
                    prf?: {
                        eval?: {
                            first: {
                                byteLength: number;
                                /** @constant */
                                "__@toStringTag@835": "ArrayBuffer";
                            } | {
                                buffer: {
                                    byteLength: number;
                                    /** @constant */
                                    "__@toStringTag@835": "ArrayBuffer";
                                } | {
                                    byteLength: number;
                                    /** @constant */
                                    "__@toStringTag@835": "SharedArrayBuffer";
                                };
                                byteLength: number;
                                byteOffset: number;
                            };
                            second?: {
                                byteLength: number;
                                /** @constant */
                                "__@toStringTag@835": "ArrayBuffer";
                            } | {
                                buffer: {
                                    byteLength: number;
                                    /** @constant */
                                    "__@toStringTag@835": "ArrayBuffer";
                                } | {
                                    byteLength: number;
                                    /** @constant */
                                    "__@toStringTag@835": "SharedArrayBuffer";
                                };
                                byteLength: number;
                                byteOffset: number;
                            };
                        };
                        evalByCredential?: {
                            [key: string]: {
                                first: {
                                    byteLength: number;
                                    /** @constant */
                                    "__@toStringTag@835": "ArrayBuffer";
                                } | {
                                    buffer: {
                                        byteLength: number;
                                        /** @constant */
                                        "__@toStringTag@835": "ArrayBuffer";
                                    } | {
                                        byteLength: number;
                                        /** @constant */
                                        "__@toStringTag@835": "SharedArrayBuffer";
                                    };
                                    byteLength: number;
                                    byteOffset: number;
                                };
                                second?: {
                                    byteLength: number;
                                    /** @constant */
                                    "__@toStringTag@835": "ArrayBuffer";
                                } | {
                                    buffer: {
                                        byteLength: number;
                                        /** @constant */
                                        "__@toStringTag@835": "ArrayBuffer";
                                    } | {
                                        byteLength: number;
                                        /** @constant */
                                        "__@toStringTag@835": "SharedArrayBuffer";
                                    };
                                    byteLength: number;
                                    byteOffset: number;
                                };
                            };
                        };
                    };
                };
            };
        };
        FinishedMoneyAssertion: {
            assertionToken: string;
        };
        EmbedOriginsResult: {
            origins: string[];
        };
        UnallocatedFundsView: {
            balance: string;
            unallocated: string;
            unallocatedBalance: string;
            asset: string;
            hasTrustline: boolean;
            belowWithdrawalMinimum: boolean;
            withdrawalMinimum?: string;
        };
        StartCashOutResultOrIdentity: components["schemas"]["StartCashOutResult"] | {
            /** @constant */
            needsIdentity: true;
            fields: components["schemas"]["Sep12Field"][];
            existing: {
                [key: string]: unknown;
            };
        };
        StartCashOutResult: {
            cashOutId: string;
            unsignedXdr: string;
        };
        Sep12Field: {
            id: string;
            type: components["schemas"]["Sep12FieldType"];
            description: string;
            required: boolean;
            minLength?: number;
            maxLength?: number;
            options?: string[];
        };
        Sep12FieldType: "text" | "date" | "choice" | "binary";
        CashOutView: {
            id: string;
            status: "confirming" | "expired" | "awaiting_signature" | "waiting" | "sent" | "paid_out" | "failed";
            statusLabel: components["schemas"]["CashOutStatusLabel"];
            amount: {
                amount: string;
                asset: string;
            };
            fiat: {
                amount: string;
                currency: string;
            };
            anchorTransactionId: string;
            moreInfoUrl?: string;
            createdAt: number;
            sentAt?: number;
            reason?: string;
            stale?: boolean;
            needsReauth?: boolean;
            reservedAmount?: string;
            paymentExpiresAt?: number;
            canResume: boolean;
            canCancel: boolean;
        };
        CashOutStatusLabel: "Waiting for your signature" | "Waiting for your transfer" | "Confirming payment" | "Sent" | "Paid out" | "Not sent" | "Expired";
        CategoryWithProviderCount: {
            id: string;
            name: string;
            slug: string;
            providerCount: number;
        };
        ProviderCardView: {
            staff?: {
                id: string;
                displayName: string;
            }[];
            id: string;
            displayName: string;
            title: string;
            category: {
                slug: string;
                name: string;
            };
            location: string;
            sessionFormat: string;
            sessionLengthMinutes: number;
            serviceCount: number;
            price: {
                amount: string;
                asset: string;
            };
            deposit: {
                amount: string;
                asset: string;
            };
            cancellationWindowHours: number;
            verifiedSessionCount: number;
            providerCancellationCount: number;
            bookingsPaused: boolean;
            timezone: string;
            earliestSlots: number[];
            timeZone: string;
            publicHours: components["schemas"]["PublicDayHours"][];
            rating: null | components["schemas"]["ReviewSummary"];
        };
        PublicDayHours: {
            weekday: string;
            hours: string;
        };
        ReviewSummary: {
            average: null | number;
            count: number;
        };
        EmptySearchSuggestions: {
            category: {
                id: string;
                name: string;
                slug: string;
            };
            providers: components["schemas"]["ProviderCardView"][];
        };
        DiscoverSuggestion: {
            kind: components["schemas"]["DiscoverSuggestionKind"];
            label: string;
            value: string;
            count: number;
        };
        DiscoverSuggestionKind: "provider" | "category" | "service";
        ProviderProfileView: {
            id: string;
            displayName: string;
            title: string;
            bio: string;
            languages: string[];
            category: {
                id: string;
                name: string;
                slug: string;
            };
            location: string;
            sessionFormat: string;
            sessionLengthMinutes: number;
            price: {
                amount: string;
                asset: string;
            };
            deposit: {
                amount: string;
                asset: string;
            };
            depositRateBps: number;
            cancellationWindowHours: number;
            cancellationPolicy: components["schemas"]["CancellationPolicy"];
            minimumNoticeMinutes: number;
            maxBookingDaysAhead: null | number;
            bufferMinutes: number;
            reminderTiming: "day-before" | "same-morning";
            verifiedSessionCount: number;
            providerCancellationCount: number;
            isApproved: boolean;
            isSuspended: boolean;
            suspensionReason: null | string;
            bookingsPaused: boolean;
            timezone: string;
            slots: number[];
            breaks?: components["schemas"]["ProviderBreak"][];
            reviews: components["schemas"]["ReviewView"][];
            reviewSummary: components["schemas"]["ReviewSummary"];
            viewerIsOwner?: boolean;
            staff?: components["schemas"]["PublicStaffWithSlots"][];
        };
        CancellationPolicy: {
            tiers: components["schemas"]["CancellationTier"][];
            providerCancelRefundBps: number;
            clientNoShowRefundBps: number;
            providerNoShowRefundBps: number;
        };
        CancellationTier: {
            hoursBefore: number;
            refundBps: number;
        };
        ProviderBreak: {
            weekday: number;
            startMinute: number;
            endMinute: number;
        };
        ReviewView: {
            id: string;
            bookingId: string;
            rating: number;
            comment: string;
            createdAt: number;
            reply: null | components["schemas"]["ReviewReply"];
        };
        ReviewReply: {
            text: string;
            createdAt: number;
            updatedAt: number;
        };
        PublicStaffWithSlots: {
            id: string;
            displayName: string;
            bio: string;
            slots: number[];
        };
        VerifiedSessionsView: {
            count: number;
            bookings: components["schemas"]["VerifiedSessionBookingView"][];
        };
        VerifiedSessionBookingView: {
            id: string;
            slotStartsAt: null | number;
            deposit: {
                amount: string;
                asset: string;
            };
        };
        DepositWeekTotals: {
            returned: {
                amount: string;
                asset: string;
            };
            released: {
                amount: string;
                asset: string;
            };
        };
        LedgerEntryView: {
            id: string;
            kind: "deposit_released" | "deposit_forfeited" | "deposit_refunded" | "dispute_split" | "balance_paid_platform" | "balance_paid_cash" | "balance_cash_correction" | "cash_out_sent" | "cash_out_failed";
            amount: {
                amount: string;
                asset: string;
            };
            bookingId?: string;
            cashOutId?: string;
            txHash?: string;
            occurredAt: number;
        };
        CloseProviderDateView: {
            date: string;
            endDate: string;
            dayCount: number;
            rangeStart: number;
            rangeEnd: number;
            releasedHoldCount: number;
            releasedBookingIds: string[];
            closedSlotCount: number;
            needsResolution: {
                bookingId: string;
                slotStartsAt: number;
            }[];
        };
        ProviderApplicationView: {
            id: string;
            state: "pending" | "approved" | "rejected";
            name: string;
            title: string;
            category: {
                id: string;
                name: string;
                slug: string;
            };
            serviceDescription: string;
            sessionFormat: string;
            sessionLengthMinutes: number;
            price: {
                amount: string;
                asset: string;
            };
            deposit: {
                amount: string;
                asset: string;
            };
            depositRateBps: number;
            cancellationWindowHours: number;
            rejectionReason: null | string;
            createdAt: number;
            decisionAt: null | number;
            profileId: null | string;
        };
        HoldSlotResult: {
            staff?: null | {
                id: string;
                displayName: string;
            };
            bookingId: string;
            holdExpiresAt: number;
            deposit: components["schemas"]["Money"];
            balance: components["schemas"]["Money"];
            price: components["schemas"]["Money"];
            cancelDeadline: number;
            cancellationPolicy: components["schemas"]["CancellationPolicy"];
            cancellationOutcome: components["schemas"]["CancellationAmounts"];
            serverTime: number;
            provider: components["schemas"]["BookingProviderSummary"];
            intakeAnswers: components["schemas"]["IntakeAnswer"][];
            /** @constant */
            isExpiredHold?: true;
            freeCancellationEnded?: boolean;
        };
        Money: {
            amount: string;
            asset: string;
        };
        CancellationAmounts: {
            clientAmount: string;
            providerAmount: string;
            refundBps: number;
            tierHoursBefore: null | number;
        };
        BookingProviderSummary: {
            id: string;
            displayName: string;
            title: string;
        };
        IntakeAnswer: {
            questionId: string;
            label: string;
            required: boolean;
            answer: string;
        };
        HoldSeriesResult: {
            seriesId: string;
            id: string;
            /** @constant */
            state: "held";
            holdExpiresAt: number;
            serverTime: number;
            provider: components["schemas"]["BookingProviderSummary"];
            timezone: string;
            intervalWeeks: number;
            occurrenceCount: number;
            firstStartsAt: number;
            deposit: components["schemas"]["Money"];
            balance: components["schemas"]["Money"];
            price: components["schemas"]["Money"];
            intakeAnswers: components["schemas"]["IntakeAnswer"][];
            bookingIds: string[];
            occurrences: components["schemas"]["SeriesOccurrenceResult"][];
        };
        SeriesOccurrenceResult: {
            bookingId: string;
            slotStartsAt: number;
            startsAt: number;
            holdExpiresAt: number;
            deposit: components["schemas"]["Money"];
            balance: components["schemas"]["Money"];
            price: components["schemas"]["Money"];
            cancelDeadline: number;
            /** @constant */
            state: "held";
            escrowState: null;
            /** @constant */
            balanceState: "unpaid";
            /** @constant */
            freeCancellationEnded?: true;
        };
        SeriesConflict: {
            startsAt: number;
            slotStartsAt: number;
            date: string;
            localDate: string;
            reason: components["schemas"]["SeriesConflictReason"];
        };
        SeriesConflictReason: "unavailable" | "buffer" | "past" | "closed" | "booking_window" | "notice" | "deadline_horizon" | "taken";
        BookingSeriesView: {
            id: string;
            seriesId: string;
            provider: components["schemas"]["BookingProviderSummary"];
            clientWalletAddress: string;
            clientEmail: null | string;
            timezone: string;
            intervalWeeks: number;
            occurrenceCount: number;
            firstStartsAt: number;
            state: "locked" | "held" | "expired" | "cancelled";
            holdExpiresAt: number;
            createdAt: number;
            serverTime: number;
            occurrences: components["schemas"]["SeriesOccurrenceView"][];
        };
        SeriesOccurrenceView: {
            bookingId: string;
            slotStartsAt: number;
            startsAt: number;
            state: "locked" | "disputed" | "released" | "refunded" | "held" | "expired";
            escrowState: null | "locked" | "disputed" | "released" | "refunded";
            balanceState: "unpaid" | "confirming" | "paid_platform" | "paid_cash";
            deposit: components["schemas"]["Money"];
            balance: components["schemas"]["Money"];
            price: components["schemas"]["Money"];
            cancelDeadline: number;
            holdExpiresAt: null | number;
            contractId: null | string;
            isExpiredHold: boolean;
            /** @constant */
            freeCancellationEnded?: true;
        };
        SeriesEndPreview: {
            seriesId: string;
            serverTime: number;
            occurrences: components["schemas"]["SeriesEndPreviewOccurrence"][];
            eligibleCount: number;
            refundCount: number;
            forfeitCount: number;
        };
        SeriesEndPreviewOccurrence: {
            bookingId: string;
            slotStartsAt: number;
            deposit: components["schemas"]["Money"];
            outcome: components["schemas"]["SeriesEndOutcome"];
            action: components["schemas"]["SeriesEndAction"];
            eligible: boolean;
            reason?: "disputed" | "released" | "refunded" | "expired" | "past" | "resolved" | "in-progress" | "declined" | "ended";
            suggestedOutcome?: "split" | "refund-client" | "pay-provider";
            escrowState: null | "locked" | "disputed" | "released" | "refunded";
        };
        SeriesEndOutcome: "none" | "refund" | "forfeit" | "hold";
        SeriesEndAction: "dispute" | "none" | "cancel-hold";
        EndBookingSeriesResult: {
            seriesId: string;
            serverTime: number;
            results: components["schemas"]["SeriesEndResultItem"][];
            succeeded: string[];
            failed: string[];
            skipped: string[];
        };
        SeriesEndResultItem: {
            bookingId: string;
            slotStartsAt: null | number;
            outcome: components["schemas"]["SeriesEndOutcome"];
            status: components["schemas"]["SeriesEndResultStatus"];
            unsignedXdr?: string;
            txHash?: string;
            suggestedOutcome?: "split" | "refund-client" | "pay-provider";
            reason?: string;
            code?: string;
            message?: string;
        };
        SeriesEndResultStatus: "failed" | "skipped" | "built" | "hold-cancelled";
        LockSeriesResult: {
            seriesId: string;
            id: string;
            contractId: string;
            txHash: string;
            hash: string;
            /** @constant */
            state: "locked";
            bookingIds: string[];
            items: components["schemas"]["CreateBookingsItem"][];
        };
        CreateBookingsItem: {
            bookingId: string;
            professional: string;
            token: string;
            amount: string;
            cancelDeadline: number;
        };
        BookingView: {
            id: string;
            seriesId?: null | string;
            series?: null | {
                id: string;
                occurrenceCount: number;
                intervalWeeks: number;
                position: number;
                previousBookingId: null | string;
                nextBookingId: null | string;
            };
            escrowState: null | "locked" | "disputed" | "released" | "refunded";
            resume: components["schemas"]["ResumeDescriptor"];
            lifecycle: {
                contractId?: string;
                action?: string;
                outcome?: "split" | "refund-client" | "pay-provider";
            };
            resolution: null | {
                outcome: "split" | "refund-client" | "pay-provider";
                clientAmount?: string;
                providerAmount?: string;
            };
            chainStateUnconfirmed: boolean;
            conflictedAt: null | number;
            pendingAction: null | "release" | "dispute" | "resolve" | "complete" | "approve";
            holdExpiresAt: null | number;
            holdTransferCompleted: boolean;
            unallocatedFundsAvailable: boolean;
            holdReleasedReason: null | "shop-closed-date" | "expiry" | "transfer-failed" | "transfer-expired" | "transfer-refunded";
            declinedAt: null | number;
            contractId: null | string;
            deploySubmitted: boolean;
            contractHistory: {
                contractId: string;
                active: boolean;
            }[];
            deposit: components["schemas"]["Money"];
            balance: components["schemas"]["Money"];
            price: components["schemas"]["Money"];
            slotStartsAt: null | number;
            disputeDeadline: null | number;
            cancelDeadline: number;
            cancellationPolicy: components["schemas"]["CancellationPolicy"];
            cancellationOutcome: components["schemas"]["CancellationAmounts"];
            serverTime: number;
            lastReconciledAt: null | number;
            entryArchived: boolean;
            stale: boolean;
            provider: components["schemas"]["BookingProviderSummary"];
            balanceState: "unpaid" | "confirming" | "paid_platform" | "paid_cash";
            balancePaymentTxHash: null | string;
            intakeAnswers: components["schemas"]["IntakeAnswer"][];
            anchorTransactionId: null | string;
            note: null | string;
            reminderShown: boolean;
            disputeOpenedByWallet: null | string;
            noFurtherReminder?: boolean;
            clientReminderSilenced?: boolean;
            receivingAddress: null | string;
        };
        ResumeDescriptor: {
            step: components["schemas"]["ResumeStep"];
            envelopeXdr?: string;
            envelopeKind?: "deploy" | "fund";
            deadlines: {
                holdExpiresAt?: number;
                envelopeExpiresAt?: number;
            };
            nextStepLabel: string;
        };
        ResumeStep: "locked" | "confirming" | "expired" | "hold" | "declined" | "awaiting-payment" | "deploy-built" | "deploy-submitted" | "fund-built" | "terminal";
        LockDepositResult: {
            /** @constant */
            deployed: true;
            contractId: string;
        } | {
            /** @constant */
            deployed: false;
            contractId: string;
            unsignedXdr: string;
            txHash: string;
        };
        SubmitTransactionResult: {
            txHash: string;
        };
        BeginAnchorSep10Result: {
            authenticated: boolean;
            unsignedXdr?: string;
        };
        LocalDepositUiStatus: "waiting" | "failed" | "paying" | "received" | "needs_trustline";
        LocalDepositRail: "sep6" | "sep24";
        BankDetails: {
            iban?: string;
            organization?: string;
            reference?: string;
            how?: string;
            extraMessage?: string;
        };
        LocalDepositView: {
            status: components["schemas"]["LocalDepositUiStatus"];
            statusLabel: string;
            rail: components["schemas"]["LocalDepositRail"];
            interactiveUrl?: string;
            bankDetails: components["schemas"]["BankDetails"];
            moreInfoUrl?: string;
            expiresAt?: number;
            holdExpiresAt: null | number;
            sandbox: boolean;
            stale?: boolean;
            reason?: string;
            needsReauth?: boolean;
            amountIn?: string;
            amountOut?: string;
            amountFee?: string;
            amountInAsset?: string;
            amountOutAsset?: string;
            amountFeeAsset?: string;
            sellAmount?: string;
            quoteExpiresAt?: number;
            indicative?: boolean;
            needsNewQuote?: boolean;
            shortfall?: boolean;
        };
        ClientBookingListItem: {
            provider: components["schemas"]["BookingProviderSummary"];
            id: string;
            seriesId: null | string;
            slotStartsAt: null | number;
            disputeDeadline: null | number;
            deposit: components["schemas"]["Money"];
            balance: components["schemas"]["Money"];
            price: components["schemas"]["Money"];
            escrowState: null | "locked" | "disputed" | "released" | "refunded";
            lifecycle: {
                contractId?: string;
                action?: string;
                outcome?: "split" | "refund-client" | "pay-provider";
            };
            pendingAction: null | "release" | "dispute" | "resolve" | "complete" | "approve";
            balanceState: "unpaid" | "confirming" | "paid_platform" | "paid_cash";
            balancePaymentTxHash: null | string;
            anchorTransactionId: null | string;
            cancelDeadline: number;
            serverTime: number;
            contractId: null | string;
            holdExpiresAt: null | number;
            holdTransferCompleted: boolean;
            unallocatedFundsAvailable: boolean;
            holdReleasedReason: null | "shop-closed-date" | "expiry" | "transfer-failed" | "transfer-expired" | "transfer-refunded";
            isExpiredHold: boolean;
            arrivedAt: null | number;
            declinedAt: null | number;
            noFurtherReminder?: boolean;
            clientReminderSilenced?: boolean;
            receivingAddress: null | string;
            stale: boolean;
        };
        NotificationPreferencesView: {
            walletAddress: string;
            preferences: {
                released: boolean;
                deposit_locked: boolean;
                approval_needed: boolean;
                dispute_opened: boolean;
                dispute_resolved: boolean;
                reminder: boolean;
                hold_about_to_end: boolean;
                slot_offered: boolean;
            };
        };
        StaffListItem: {
            slots: number[];
            id: string;
            displayName: string;
            bio: string;
            isActive: boolean;
            walletAddress: null | string;
            bufferMinutes: null | number;
            minimumNoticeMinutes: null | number;
        };
        StaffView: {
            id: string;
            displayName: string;
            bio: string;
            isActive: boolean;
            walletAddress: null | string;
            bufferMinutes: null | number;
            minimumNoticeMinutes: null | number;
        };
        UpdateStaffResult: {
            staff: components["schemas"]["StaffView"];
            futureBookingsKept: number;
        };
        StaffBookingItem: {
            id: string;
            shopName: string;
            staffName: string;
            slotStartsAt: null | number;
            escrowState: null | string;
            balanceState: string;
        };
        ProviderBookingListItem: {
            staffId: null | string;
            staffName: null | string;
            clientWalletAddress: string;
            clientEmail: null | string;
            intakeAnswers: components["schemas"]["IntakeAnswer"][];
            inPersonBalance: null | components["schemas"]["InPersonBalanceView"];
            id: string;
            seriesId: null | string;
            slotStartsAt: null | number;
            disputeDeadline: null | number;
            deposit: components["schemas"]["Money"];
            balance: components["schemas"]["Money"];
            price: components["schemas"]["Money"];
            escrowState: null | "locked" | "disputed" | "released" | "refunded";
            lifecycle: {
                contractId?: string;
                action?: string;
                outcome?: "split" | "refund-client" | "pay-provider";
            };
            pendingAction: null | "release" | "dispute" | "resolve" | "complete" | "approve";
            balanceState: "unpaid" | "confirming" | "paid_platform" | "paid_cash";
            balancePaymentTxHash: null | string;
            anchorTransactionId: null | string;
            cancelDeadline: number;
            serverTime: number;
            contractId: null | string;
            holdExpiresAt: null | number;
            holdTransferCompleted: boolean;
            unallocatedFundsAvailable: boolean;
            holdReleasedReason: null | "shop-closed-date" | "expiry" | "transfer-failed" | "transfer-expired" | "transfer-refunded";
            isExpiredHold: boolean;
            arrivedAt: null | number;
            declinedAt: null | number;
            noFurtherReminder?: boolean;
            clientReminderSilenced?: boolean;
            receivingAddress: null | string;
            stale: boolean;
        };
        InPersonBalanceView: {
            amount: components["schemas"]["Money"];
            replaced: null | components["schemas"]["Money"];
            correctedAt: null | number;
        };
        ProviderTrustlineStatus: {
            hasTrustline: null | false | true;
        };
        CashOutBalanceView: {
            balance: string;
            reserved: string;
            asset: string;
            hasTrustline: boolean;
            limits?: components["schemas"]["CashOutLimitsView"];
        };
        CashOutLimitsView: {
            min?: string;
            max?: string;
            currency?: string;
        };
        UnsignedTransaction: {
            unsignedXdr: string;
            txHash: string;
        };
        ReleaseDepositResult: {
            /** @constant */
            status: "ready";
            contractId: string;
            unsignedXdr: string;
            txHash: string;
        } | {
            /** @constant */
            status: "applied";
            contractId: string;
        };
        OpenDisputeResult: {
            reason: "client-cancel" | "provider-cancel" | "client-no-show" | "provider-no-show" | "disagreement";
            suggestedOutcome?: "split" | "refund-client" | "pay-provider";
            note?: string;
            evidenceHash?: string;
            unsignedXdr: string;
            txHash: string;
        };
        ResolveBookingDisputeResult: {
            outcome: "split" | "refund-client" | "pay-provider";
            clientAmount?: string;
            providerAmount?: string;
            unsignedXdr: string;
            txHash: string;
        };
        AdminDisputeListItem: {
            bookingId: string;
            contractId: string;
            openedByWallet: string;
            openedByRole?: "client" | "provider";
            reason: "client-cancel" | "provider-cancel" | "client-no-show" | "provider-no-show" | "disagreement" | "unknown";
            suggestedOutcome?: "split" | "refund-client" | "pay-provider";
            amount: components["schemas"]["Money"];
            provider: components["schemas"]["BookingProviderSummary"];
            clientWalletAddress: string;
            slotStartsAt: null | number;
            openedAt: null | number;
            note?: string;
            evidenceHash?: string;
            pendingAction: null | "release" | "dispute" | "resolve" | "complete" | "approve";
            intakeAnswers: components["schemas"]["IntakeAnswer"][];
        };
        PendingDisputeListItem: {
            bookingId: string;
            contractId: string;
            openedByWallet: string;
            openedByRole?: "client" | "provider";
            reason: "client-cancel" | "provider-cancel" | "client-no-show" | "provider-no-show" | "disagreement";
            amount: components["schemas"]["Money"];
            provider: components["schemas"]["BookingProviderSummary"];
            clientWalletAddress: string;
            submittedAt: number;
            pendingAction: null | "release" | "dispute" | "resolve" | "complete" | "approve";
        };
        AdminProviderApplicationView: {
            walletAddress: string;
            adminNote: null | string;
            id: string;
            state: "pending" | "approved" | "rejected";
            name: string;
            title: string;
            category: {
                id: string;
                name: string;
                slug: string;
            };
            serviceDescription: string;
            sessionFormat: string;
            sessionLengthMinutes: number;
            price: {
                amount: string;
                asset: string;
            };
            deposit: {
                amount: string;
                asset: string;
            };
            depositRateBps: number;
            cancellationWindowHours: number;
            rejectionReason: null | string;
            createdAt: number;
            decisionAt: null | number;
            profileId: null | string;
        };
        AdminOperationsView: {
            groups: components["schemas"]["OperationsGroup"][];
            total: number;
            page: number;
            pageSize: number;
            thresholds: {
                unconfirmedSubmissionSeconds: number;
                staleReconcileSeconds: number;
            };
            jobs: components["schemas"]["JobStatus"][];
            feePayer: {
                address: null | string;
                balance: null | string;
            };
        };
        OperationsGroup: {
            cause: "unconfirmed_submission" | "open_anomaly" | "stale_reconciliation" | "completed_transfer_no_lock" | "slot_conflict";
            total: number;
            entries: components["schemas"]["OperationsBookingEntry"][];
        };
        OperationsBookingEntry: {
            bookingId: string;
            causes: ("unconfirmed_submission" | "open_anomaly" | "stale_reconciliation" | "completed_transfer_no_lock" | "slot_conflict")[];
            shop: null | {
                id: string;
                displayName: string;
            };
            providerProfileId: string;
            clientWalletAddress: string;
            escrowState: null | string;
            balanceState: string;
            contractId: null | string;
            slotStartsAt: null | number;
            holdExpiresAt: null | number;
            lastReconciledAt: null | number;
            deploySubmittedAt: null | number;
            anchorStatus: null | string;
            anomalyId?: string;
            reason?: string;
            timeline: components["schemas"]["OperationTimelineEvent"][];
        };
        OperationTimelineEvent: {
            type: "transaction" | "anomaly" | "hold_created" | "anchor_transfer" | "reconciled_transition";
            at: null | number;
            label: string;
            txHash?: null | string;
            contractId?: null | string;
            lifecycleAction?: null | string;
            ledgerSeq?: null | string;
            state?: null | string;
        };
        JobStatus: {
            name: string;
            lastRunAt: null | number;
            lastOutcome: null | "ok" | "failed";
            lastDurationMs: null | number;
        };
        DuplicateBalancePayment: {
            bookingId: string;
            providerWalletAddress: string;
            clientWalletAddress: string;
            amount: string;
            asset: string;
            txHashes: string[];
        };
        AuditHead: {
            seq: number;
            hash: string;
        };
        JobStatus2: {
            name: string;
            registered: boolean;
            running: boolean;
            lastError: null | string;
            leaseOwner: null | string;
            leaseExpiresAt: null | number;
            nextRunAt: null | number;
            lastStartedAt: null | number;
            lastFinishedAt: null | number;
            lastSucceededAt: null | number;
            lastDurationMs: null | number;
            lastErrorAt: null | number;
            consecutiveFailures: number;
            runCount: number;
        };
        RefusedTransitionCounts: {
            total: number;
            byMachine: {
                balance: number;
                escrow: number;
                cash_out: number;
            };
            bySource: {
                admin: number;
                reconciler: number;
                event_worker: number;
                user_action: number;
            };
        };
        ReviewReportListItem: {
            id: string;
            reviewId: string;
            reason: string;
            reportedByWallet: string;
            createdAt: number;
            review: {
                rating: number;
                comment: string;
                hiddenAt: null | number;
                hiddenReason: null | string;
            };
            providerProfileId: string;
        };
        BuildBalancePaymentResult: {
            unsignedXdr: string;
        };
        SubmitBalancePaymentResult: {
            txHash: string;
        };
        SwapQuote: {
            sourceAsset: {
                "#private": unknown;
                code: string;
                issuer?: string;
                _toXdrObject: unknown;
            };
            destinationAsset: {
                "#private": unknown;
                code: string;
                issuer?: string;
                _toXdrObject: unknown;
            };
            destinationAmount: string;
            sourceAmount: string;
            maxSendAmount: string;
            path: {
                "#private": unknown;
                code: string;
                issuer?: string;
                _toXdrObject: unknown;
            }[];
            expiresAt: number;
        };
        ListConvertibleSwapAssetsResult: {
            destinationAsset: {
                code: string;
                issuer: string;
            };
            destinationAmount: string;
            assets: components["schemas"]["ConvertibleSwapAsset"][];
        };
        ConvertibleSwapAsset: {
            asset: {
                code: string;
                issuer: null | string;
                native: boolean;
            };
            availableBalance: string;
            requiredAmount: string;
            maxSendAmount: string;
            path: {
                code: string;
                issuer: null | string;
            }[];
            expiresAt: number;
        };
        SavedShopListItem: {
            id: string;
            provider: {
                id: string;
                displayName: string;
                title: string;
                location: string;
                categoryId: string;
                sessionFormat: string;
                sessionLengthMinutes: number;
                priceAmount: string;
                depositRateBps: number;
                cancellationWindowHours: number;
                isApproved: boolean;
                verifiedSessionCount: number;
            };
            savedAt: number;
        };
        ShopReportListItem: {
            id: string;
            reason: string;
            createdAt: number;
            reportedByWallet: string;
            provider: {
                id: string;
                displayName: string;
                walletAddress: string;
                isApproved: boolean;
            };
        };
        WaitlistEntry: {
            id: string;
            providerProfileId: string;
            clientWalletAddress: string;
            date: string;
            note: null | string;
            status: "waiting" | "offered" | "claimed";
            offeredSlotId: null | string;
            offeredSlotStartsAt: null | number;
            offerExpiresAt: null | number;
            createdAt: number;
        };
    };
    responses: never;
    parameters: never;
    requestBodies: never;
    headers: never;
    pathItems: never;
}
export type $defs = Record<string, never>;
export interface operations {
    getEmbedById: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "text/html": string;
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "text/plain": string;
                };
            };
        };
    };
    getSeoProviderById: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": string;
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "text/plain": string;
                };
            };
        };
    };
    "getSeoSitemap.xml": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": string;
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    "getSeoRobots.txt": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": string;
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    getHealth: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        status: "ok";
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    getReady: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        status: "ready" | "not_ready";
                        checks: {
                            [key: string]: {
                                ok: boolean;
                                error?: string;
                            };
                        };
                    } | {
                        status: "ready" | "not_ready";
                        checks: {
                            database: {
                                ok: boolean;
                            } | {
                                ok: boolean;
                                error: string;
                            };
                            escrowConfig: {
                                ok: boolean;
                            } | {
                                ok: boolean;
                                error: string;
                            };
                            rpc: {
                                ok: boolean;
                                error?: string;
                            };
                            anchor: {
                                ok: boolean;
                                error?: string;
                            };
                        };
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        status: "ready" | "not_ready";
                        checks: {
                            [key: string]: {
                                ok: boolean;
                                error?: string;
                            };
                        };
                    } | {
                        status: "ready" | "not_ready";
                        checks: {
                            database: {
                                ok: boolean;
                            } | {
                                ok: boolean;
                                error: string;
                            };
                            escrowConfig: {
                                ok: boolean;
                            } | {
                                ok: boolean;
                                error: string;
                            };
                            rpc: {
                                ok: boolean;
                                error?: string;
                            };
                            anchor: {
                                ok: boolean;
                                error?: string;
                            };
                        };
                    };
                };
            };
        };
    };
    getReadiness: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        status: "ready" | "not_ready";
                        checks: {
                            [key: string]: {
                                ok: boolean;
                                error?: string;
                            };
                        };
                    } | {
                        status: "ready" | "not_ready";
                        checks: {
                            database: {
                                ok: boolean;
                            } | {
                                ok: boolean;
                                error: string;
                            };
                            escrowConfig: {
                                ok: boolean;
                            } | {
                                ok: boolean;
                                error: string;
                            };
                            rpc: {
                                ok: boolean;
                                error?: string;
                            };
                            anchor: {
                                ok: boolean;
                                error?: string;
                            };
                        };
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        status: "ready" | "not_ready";
                        checks: {
                            [key: string]: {
                                ok: boolean;
                                error?: string;
                            };
                        };
                    } | {
                        status: "ready" | "not_ready";
                        checks: {
                            database: {
                                ok: boolean;
                            } | {
                                ok: boolean;
                                error: string;
                            };
                            escrowConfig: {
                                ok: boolean;
                            } | {
                                ok: boolean;
                                error: string;
                            };
                            rpc: {
                                ok: boolean;
                                error?: string;
                            };
                            anchor: {
                                ok: boolean;
                                error?: string;
                            };
                        };
                    };
                };
            };
        };
    };
    getMetrics: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "text/plain": string;
                };
            };
            /** @description Pactly API error */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "NOT_FOUND";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    postAuthChallenge: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    publicKey: string;
                } & {
                    [key: string]: unknown;
                };
            };
        };
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        transaction: string;
                    };
                };
            };
            /** @description Pactly API error */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "invalid_request";
                        message: string;
                    } | {
                        /** @constant */
                        code: "invalid_account";
                        message: string;
                    } | {
                        /** @enum {string} */
                        code: "invalid_request";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    postAuthVerify: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    transaction: string;
                } & {
                    [key: string]: unknown;
                };
            };
        };
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        token: string;
                        renewalToken: string;
                        sessionId: string;
                        walletAddress: string;
                        expiresAt: number;
                    };
                };
            };
            /** @description Pactly API error */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "invalid_request";
                        message: string;
                    } | {
                        /** @enum {string} */
                        code: "invalid_request";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "challenge_expired";
                        message: string;
                    } | {
                        /** @constant */
                        code: "challenge_replayed";
                        message: string;
                    } | {
                        /** @constant */
                        code: "challenge_invalid";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    postAuthPasskeyRegisterOptions: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: {
            content: {
                "application/json": {
                    displayName?: string;
                } & {
                    [key: string]: unknown;
                };
            };
        };
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RegistrationOptionsResult"];
                };
            };
            /** @description Pactly API error */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "invalid_request";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    postAuthPasskeyRegisterVerify: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    registrationId: string;
                    response: Record<string, never>;
                } & {
                    [key: string]: unknown;
                };
            };
        };
        responses: {
            /** @description Successful response */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        token: string;
                        renewalToken: string;
                        sessionId: string;
                        walletAddress: string;
                        expiresAt: number;
                    };
                };
            };
            /** @description Pactly API error */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "invalid_request";
                        message: string;
                    } | {
                        /** @enum {string} */
                        code: "invalid_request";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "PASSKEY_INVALID";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            410: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "CHALLENGE_EXPIRED";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    postAuthPasskeyLoginOptions: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["LoginOptionsResult"];
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    postAuthPasskeyLoginVerify: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    loginId: string;
                    response: Record<string, never>;
                } & {
                    [key: string]: unknown;
                };
            };
        };
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        token: string;
                        renewalToken: string;
                        sessionId: string;
                        walletAddress: string;
                        expiresAt: number;
                    };
                };
            };
            /** @description Pactly API error */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "invalid_request";
                        message: string;
                    } | {
                        /** @enum {string} */
                        code: "invalid_request";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "PASSKEY_INVALID";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "PASSKEY_UNKNOWN";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        overLimit: true;
                        waitMs: number;
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    getAuthPasskeyKitConfig: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        walletWasmHash: string;
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    postAuthPasskeyKitSubmit: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: {
            content: {
                "application/json": Record<string, never>;
            };
        };
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        hash: string;
                    };
                };
            };
            /** @description Pactly API error */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "invalid_request";
                        message: string;
                    } | {
                        code: string;
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "invalid_token";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        code: string;
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        code: string;
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "RATE_LIMITED";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            502: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "PASSKEY_KIT_SUBMIT";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        code: string;
                        message: string;
                    };
                };
            };
        };
    };
    postAuthPasskeyKitSessionOptions: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: {
            content: {
                "application/json": Record<string, never>;
            };
        };
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        loginId: string;
                        options: {
                            challenge: string;
                            timeout?: number;
                            rpId?: string;
                            allowCredentials?: {
                                id: string;
                                transports?: string[];
                                type: string;
                            }[];
                            userVerification?: "discouraged" | "preferred" | "required";
                            hints?: ("hybrid" | "security-key" | "client-device")[];
                            extensions?: {
                                appid?: string;
                                credProps?: boolean;
                                hmacCreateSecret?: boolean;
                                minPinLength?: boolean;
                                prf?: {
                                    eval?: {
                                        first: {
                                            byteLength: number;
                                            /** @constant */
                                            "__@toStringTag@835": "ArrayBuffer";
                                        } | {
                                            buffer: {
                                                byteLength: number;
                                                /** @constant */
                                                "__@toStringTag@835": "ArrayBuffer";
                                            } | {
                                                byteLength: number;
                                                /** @constant */
                                                "__@toStringTag@835": "SharedArrayBuffer";
                                            };
                                            byteLength: number;
                                            byteOffset: number;
                                        };
                                        second?: {
                                            byteLength: number;
                                            /** @constant */
                                            "__@toStringTag@835": "ArrayBuffer";
                                        } | {
                                            buffer: {
                                                byteLength: number;
                                                /** @constant */
                                                "__@toStringTag@835": "ArrayBuffer";
                                            } | {
                                                byteLength: number;
                                                /** @constant */
                                                "__@toStringTag@835": "SharedArrayBuffer";
                                            };
                                            byteLength: number;
                                            byteOffset: number;
                                        };
                                    };
                                    evalByCredential?: {
                                        [key: string]: {
                                            first: {
                                                byteLength: number;
                                                /** @constant */
                                                "__@toStringTag@835": "ArrayBuffer";
                                            } | {
                                                buffer: {
                                                    byteLength: number;
                                                    /** @constant */
                                                    "__@toStringTag@835": "ArrayBuffer";
                                                } | {
                                                    byteLength: number;
                                                    /** @constant */
                                                    "__@toStringTag@835": "SharedArrayBuffer";
                                                };
                                                byteLength: number;
                                                byteOffset: number;
                                            };
                                            second?: {
                                                byteLength: number;
                                                /** @constant */
                                                "__@toStringTag@835": "ArrayBuffer";
                                            } | {
                                                buffer: {
                                                    byteLength: number;
                                                    /** @constant */
                                                    "__@toStringTag@835": "ArrayBuffer";
                                                } | {
                                                    byteLength: number;
                                                    /** @constant */
                                                    "__@toStringTag@835": "SharedArrayBuffer";
                                                };
                                                byteLength: number;
                                                byteOffset: number;
                                            };
                                        };
                                    };
                                };
                            };
                        };
                    };
                };
            };
            /** @description Successful response */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        contractId: string;
                        token: string;
                        renewalToken: string;
                        sessionId: string;
                        walletAddress: string;
                        expiresAt: number;
                    };
                };
            };
            /** @description Pactly API error */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "invalid_request";
                        message: string;
                    } | {
                        /** @constant */
                        code: "PASSKEY_KIT_ACCOUNT";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "WALLET_LOGIN";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "RATE_LIMITED";
                        message: string;
                    } | {
                        /** @constant */
                        code: "WALLET_LOGIN";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "WALLET_LOGIN_UNAVAILABLE";
                        message: string;
                    } | {
                        /** @constant */
                        code: "WALLET_LOGIN";
                        message: string;
                    };
                };
            };
        };
    };
    postAuthPasskeyKitSessionVerify: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: {
            content: {
                "application/json": Record<string, never>;
            };
        };
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        loginId: string;
                        options: {
                            challenge: string;
                            timeout?: number;
                            rpId?: string;
                            allowCredentials?: {
                                id: string;
                                transports?: string[];
                                type: string;
                            }[];
                            userVerification?: "discouraged" | "preferred" | "required";
                            hints?: ("hybrid" | "security-key" | "client-device")[];
                            extensions?: {
                                appid?: string;
                                credProps?: boolean;
                                hmacCreateSecret?: boolean;
                                minPinLength?: boolean;
                                prf?: {
                                    eval?: {
                                        first: {
                                            byteLength: number;
                                            /** @constant */
                                            "__@toStringTag@835": "ArrayBuffer";
                                        } | {
                                            buffer: {
                                                byteLength: number;
                                                /** @constant */
                                                "__@toStringTag@835": "ArrayBuffer";
                                            } | {
                                                byteLength: number;
                                                /** @constant */
                                                "__@toStringTag@835": "SharedArrayBuffer";
                                            };
                                            byteLength: number;
                                            byteOffset: number;
                                        };
                                        second?: {
                                            byteLength: number;
                                            /** @constant */
                                            "__@toStringTag@835": "ArrayBuffer";
                                        } | {
                                            buffer: {
                                                byteLength: number;
                                                /** @constant */
                                                "__@toStringTag@835": "ArrayBuffer";
                                            } | {
                                                byteLength: number;
                                                /** @constant */
                                                "__@toStringTag@835": "SharedArrayBuffer";
                                            };
                                            byteLength: number;
                                            byteOffset: number;
                                        };
                                    };
                                    evalByCredential?: {
                                        [key: string]: {
                                            first: {
                                                byteLength: number;
                                                /** @constant */
                                                "__@toStringTag@835": "ArrayBuffer";
                                            } | {
                                                buffer: {
                                                    byteLength: number;
                                                    /** @constant */
                                                    "__@toStringTag@835": "ArrayBuffer";
                                                } | {
                                                    byteLength: number;
                                                    /** @constant */
                                                    "__@toStringTag@835": "SharedArrayBuffer";
                                                };
                                                byteLength: number;
                                                byteOffset: number;
                                            };
                                            second?: {
                                                byteLength: number;
                                                /** @constant */
                                                "__@toStringTag@835": "ArrayBuffer";
                                            } | {
                                                buffer: {
                                                    byteLength: number;
                                                    /** @constant */
                                                    "__@toStringTag@835": "ArrayBuffer";
                                                } | {
                                                    byteLength: number;
                                                    /** @constant */
                                                    "__@toStringTag@835": "SharedArrayBuffer";
                                                };
                                                byteLength: number;
                                                byteOffset: number;
                                            };
                                        };
                                    };
                                };
                            };
                        };
                    };
                };
            };
            /** @description Successful response */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        contractId: string;
                        token: string;
                        renewalToken: string;
                        sessionId: string;
                        walletAddress: string;
                        expiresAt: number;
                    };
                };
            };
            /** @description Pactly API error */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "invalid_request";
                        message: string;
                    } | {
                        /** @constant */
                        code: "PASSKEY_KIT_ACCOUNT";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "WALLET_LOGIN";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "RATE_LIMITED";
                        message: string;
                    } | {
                        /** @constant */
                        code: "WALLET_LOGIN";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "WALLET_LOGIN_UNAVAILABLE";
                        message: string;
                    } | {
                        /** @constant */
                        code: "WALLET_LOGIN";
                        message: string;
                    };
                };
            };
        };
    };
    postAuthRenew: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: {
            content: {
                "application/json": Record<string, never>;
            };
        };
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        token: string;
                        renewalToken: string;
                        expiresAt: number;
                        sessionId: string;
                        walletAddress: string;
                    };
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "unauthorized";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "RATE_LIMITED";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    postAuthSignOut: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        ok: true;
                    };
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "unauthorized" | "session_expired";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    getMeSessions: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        sessions: components["schemas"]["SessionView"][];
                    };
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "unauthorized" | "session_expired";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    deleteMeSessionsById: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        ok: true;
                    };
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "unauthorized" | "session_expired";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    postAuthAssertionOptions: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MoneyAssertionOptionsResult"];
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "unauthorized" | "session_expired";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "PASSKEY_NOT_REGISTERED";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    postAuthAssertionVerify: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    assertionId: string;
                    response: Record<string, never>;
                } & {
                    [key: string]: unknown;
                };
            };
        };
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["FinishedMoneyAssertion"];
                };
            };
            /** @description Pactly API error */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "invalid_request";
                        message: string;
                    } | {
                        /** @constant */
                        code: "PASSKEY_INVALID";
                        message: string;
                    } | {
                        /** @enum {string} */
                        code: "invalid_request";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "unauthorized" | "session_expired";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "PASSKEY_NOT_REGISTERED";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    getMeProviderEmbedOrigins: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        origins: string[];
                        providerId: string;
                    };
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "unauthorized" | "session_expired";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "NOT_A_PROVIDER";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    postMeProviderEmbedOrigins: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: {
            content: {
                "application/json": Record<string, never>;
            };
        };
        responses: {
            /** @description Successful response */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["EmbedOriginsResult"];
                };
            };
            /** @description Pactly API error */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "INVALID_ORIGIN";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "unauthorized" | "session_expired";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "NOT_A_PROVIDER";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "TOO_MANY_ORIGINS";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    deleteMeProviderEmbedOrigins: {
        parameters: {
            query?: {
                origin?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["EmbedOriginsResult"];
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "unauthorized" | "session_expired";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "NOT_A_PROVIDER";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    getMeAccount: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        walletAddress: string;
                        displayName: string;
                        funded: boolean;
                        usdcTrustline: boolean;
                        unallocatedBalance: string;
                        unallocated: components["schemas"]["UnallocatedFundsView"] | {
                            balance: string;
                            unallocated: string;
                            unallocatedBalance: string;
                            asset: string;
                            hasTrustline: boolean;
                            belowWithdrawalMinimum: boolean;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "unauthorized" | "session_expired";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "NO_CUSTODIAL_ACCOUNT";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    postMeAccountReturn: {
        parameters: {
            query?: never;
            header?: {
                "Idempotency-Key"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: {
            content: {
                "application/json": Record<string, never>;
            };
        };
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["StartCashOutResultOrIdentity"];
                };
            };
            /** @description Pactly API error */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "invalid_request";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "unauthorized" | "session_expired";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "ASSERTION_REQUIRED";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    postMeAccountReturnByIdSubmit: {
        parameters: {
            query?: never;
            header?: {
                "Idempotency-Key"?: string;
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: {
            content: {
                "application/json": Record<string, never>;
            };
        };
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CashOutView"];
                };
            };
            /** @description Pactly API error */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "invalid_request";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "unauthorized" | "session_expired";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "ASSERTION_REQUIRED";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    postMeSign: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    unsignedXdr: string;
                    passkeyContractId?: string;
                } & {
                    [key: string]: unknown;
                };
            };
        };
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        signedXdr: string;
                    };
                };
            };
            /** @description Pactly API error */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "invalid_request";
                        message: string;
                    } | {
                        /** @enum {string} */
                        code: "invalid_request";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "unauthorized" | "session_expired";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "ASSERTION_REQUIRED";
                        message: string;
                    } | {
                        /** @constant */
                        code: "ASSERTION_STALE";
                        message: string;
                    } | {
                        code: string;
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "NO_CUSTODIAL_ACCOUNT";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "SIGNING_RATE_LIMITED";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    getRate: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        indicative: true;
                        rate: string;
                        currency: string;
                        decimals: number;
                        quotedAt: number;
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "RATE_UNAVAILABLE";
                        message: string;
                    };
                };
            };
        };
    };
    getCategories: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        categories: components["schemas"]["CategoryWithProviderCount"][];
                    };
                };
            };
            /** @description Pactly API error */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "RATE_LIMITED";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    getProofById: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        id: string;
                        status: string;
                        resolution: null | {
                            /** @constant */
                            outcome: "split";
                            clientAmount: null | string;
                            providerAmount: null | string;
                        };
                        shop: {
                            displayName: string;
                            title: string;
                            location: string;
                        };
                        slotStartsAt: null | number;
                        series: boolean;
                        deposit: {
                            amount: string;
                            asset: string;
                        };
                        contractId: null | string;
                        releaseTxHash: null | string;
                    };
                };
            };
            /** @description Pactly API error */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "NOT_FOUND";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    getProviders: {
        parameters: {
            query?: {
                q?: string;
                format?: string[];
                minPrice?: string;
                maxPrice?: string;
                maxDepositBps?: string;
                when?: string;
                sort?: string;
                category?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        providers: components["schemas"]["ProviderCardView"][];
                        suggestions: components["schemas"]["EmptySearchSuggestions"];
                    } | {
                        providers: components["schemas"]["ProviderCardView"][];
                    };
                };
            };
            /** @description Pactly API error */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "RATE_LIMITED";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    getProvidersSuggest: {
        parameters: {
            query?: {
                q?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        suggestions: components["schemas"]["DiscoverSuggestion"][];
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    getProvidersById: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProviderProfileView"];
                };
            };
            /** @description Pactly API error */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "PROVIDER_NOT_FOUND";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "RATE_LIMITED";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    getQuote: {
        parameters: {
            query: {
                amount: string;
                refresh?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        indicative: true;
                        amount: string;
                        asset: string;
                        fiat: {
                            amount: string;
                            currency: string;
                            decimals: number;
                        };
                        quotedAt: number;
                        maxAgeSeconds: number;
                        expiresAt: number;
                        /** @constant */
                        spreadApplied: true;
                    };
                };
            };
            /** @description Pactly API error */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "INVALID_AMOUNT";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "QUOTE_UNSUPPORTED";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "QUOTE_UNAVAILABLE";
                        message: string;
                    };
                };
            };
        };
    };
    getMeProvider: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProviderProfileView"];
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "unauthorized" | "session_expired";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "NOT_A_PROVIDER";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    putMeProviderRules: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    priceAmount: string;
                    depositRateBps: number;
                    cancellationWindowHours: number;
                    minimumNoticeMinutes?: number;
                    maxBookingDaysAhead?: number | null;
                    bufferMinutes?: number;
                    /** @enum {string} */
                    reminderTiming?: "same-morning" | "day-before";
                } & {
                    [key: string]: unknown;
                };
            };
        };
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProviderProfileView"];
                };
            };
            /** @description Pactly API error */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "INVALID_RULES";
                        message: string;
                        details: {
                            [key: string]: string;
                        };
                    } | {
                        /** @enum {string} */
                        code: "INVALID_RULES";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "unauthorized" | "session_expired";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "NOT_A_PROVIDER";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    getMeProviderVerifiedSessions: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["VerifiedSessionsView"];
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "unauthorized" | "session_expired";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "NOT_A_PROVIDER";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    getMeProviderDepositWeekTotals: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["DepositWeekTotals"];
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "unauthorized" | "session_expired";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "NOT_A_PROVIDER";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    getMeProviderLedger: {
        parameters: {
            query?: {
                limit?: string;
                cursor?: string;
                from?: string;
                to?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        entries: components["schemas"]["LedgerEntryView"][];
                        nextCursor: null | string;
                    };
                };
            };
            /** @description Pactly API error */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "INVALID_QUERY";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "unauthorized" | "session_expired";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "NOT_A_PROVIDER";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    putMeProviderPause: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    paused: boolean;
                } & {
                    [key: string]: unknown;
                };
            };
        };
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProviderProfileView"];
                };
            };
            /** @description Pactly API error */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "INVALID_PAUSE";
                        message: string;
                        details: {
                            paused: string;
                        };
                    } | {
                        /** @enum {string} */
                        code: "INVALID_PAUSE";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "unauthorized" | "session_expired";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "NOT_A_PROVIDER";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    putMeProviderBreaks: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    breaks: ({
                        weekday: number;
                        startMinute: number;
                        endMinute: number;
                    } & {
                        [key: string]: unknown;
                    })[];
                } & {
                    [key: string]: unknown;
                };
            };
        };
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProviderProfileView"];
                };
            };
            /** @description Pactly API error */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "INVALID_BREAKS";
                        message: string;
                        details: {
                            [key: string]: unknown;
                        };
                    } | {
                        /** @enum {string} */
                        code: "INVALID_BREAKS";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "unauthorized" | "session_expired";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "NOT_A_PROVIDER";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    putMeProviderTimezone: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    timezone: string;
                } & {
                    [key: string]: unknown;
                };
            };
        };
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProviderProfileView"];
                };
            };
            /** @description Pactly API error */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "INVALID_TIMEZONE";
                        message: string;
                        details: {
                            [key: string]: string;
                        };
                    } | {
                        /** @enum {string} */
                        code: "INVALID_TIMEZONE";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "unauthorized" | "session_expired";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "NOT_A_PROVIDER";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    putMeProviderAvailability: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    slots: number[];
                } & {
                    [key: string]: unknown;
                };
            };
        };
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProviderProfileView"];
                };
            };
            /** @description Pactly API error */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "INVALID_SLOTS";
                        message: string;
                        details: {
                            slots: string;
                        };
                    } | {
                        /** @constant */
                        code: "INVALID_SLOTS";
                        message: string;
                        details: {
                            weekday: string;
                        };
                    } | {
                        /** @constant */
                        code: "INVALID_SLOTS";
                        message: string;
                        details: {
                            [key: string]: unknown;
                        };
                    } | {
                        /** @enum {string} */
                        code: "INVALID_SLOTS";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "unauthorized" | "session_expired";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "NOT_A_PROVIDER";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    putMeProviderProfile: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    title: string;
                    bio: string;
                    languages: string[];
                    sessionLengthMinutes: number;
                    location: string;
                } & {
                    [key: string]: unknown;
                };
            };
        };
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProviderProfileView"];
                };
            };
            /** @description Pactly API error */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "INVALID_PROFILE";
                        message: string;
                        details: {
                            [key: string]: string;
                        };
                    } | {
                        /** @enum {string} */
                        code: "INVALID_PROFILE";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "unauthorized" | "session_expired";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "NOT_APPROVED";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "NOT_A_PROVIDER";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    postMeProviderAvailabilityCloseDate: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    date: string;
                    endDate?: string;
                    tzOffsetMinutes?: number;
                } & {
                    [key: string]: unknown;
                };
            };
        };
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CloseProviderDateView"];
                };
            };
            /** @description Pactly API error */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "INVALID_DATE";
                        message: string;
                        details: {
                            [key: string]: string;
                        };
                    } | {
                        /** @enum {string} */
                        code: "INVALID_DATE";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "unauthorized" | "session_expired";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "NOT_A_PROVIDER";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    getMeProviderClosedDates: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        closedDates: string[];
                    };
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "unauthorized" | "session_expired";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    postMeProviderClosedDates: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    date: string;
                } & {
                    [key: string]: unknown;
                };
            };
        };
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        closedDates: string[];
                    };
                };
            };
            /** @description Pactly API error */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "INVALID_CLOSED_DATE";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "unauthorized" | "session_expired";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    putMeProviderClosedDatesByDate: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                date: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        closedDates: string[];
                    };
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "unauthorized" | "session_expired";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    deleteMeProviderClosedDatesByDate: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                date: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        closedDates: string[];
                    };
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "unauthorized" | "session_expired";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    getMeProviderAvailabilityClosed: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        closedDates: string[];
                    };
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "unauthorized" | "session_expired";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    putMeProviderAvailabilityClosedByDate: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                date: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        closedDates: string[];
                    };
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "unauthorized" | "session_expired";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    deleteMeProviderAvailabilityClosedByDate: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                date: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        closedDates: string[];
                    };
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "unauthorized" | "session_expired";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    getMeProviderApplication: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        application: components["schemas"]["ProviderApplicationView"];
                    };
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "unauthorized" | "session_expired";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "NO_APPLICATION";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    putMeProviderApplication: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    name: string;
                    title: string;
                    categoryId: string;
                    location: string;
                    serviceDescription: string;
                    /** @enum {string} */
                    sessionFormat: "in_person" | "video";
                    sessionLengthMinutes: number;
                    priceAmount: string;
                    depositRateBps: number;
                    cancellationWindowHours: number;
                } & {
                    [key: string]: unknown;
                };
            };
        };
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        application: components["schemas"]["ProviderApplicationView"];
                    };
                };
            };
            /** @description Pactly API error */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "INVALID_APPLICATION";
                        message: string;
                        details: {
                            [key: string]: string;
                        };
                    } | {
                        /** @enum {string} */
                        code: "INVALID_APPLICATION";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "unauthorized" | "session_expired";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "NO_APPLICATION";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "APPLICATION_DECIDED";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    postMeProviderApplication: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    name: string;
                    title: string;
                    categoryId: string;
                    location: string;
                    serviceDescription: string;
                    /** @enum {string} */
                    sessionFormat: "in_person" | "video";
                    sessionLengthMinutes: number;
                    priceAmount: string;
                    depositRateBps: number;
                    cancellationWindowHours: number;
                } & {
                    [key: string]: unknown;
                };
            };
        };
        responses: {
            /** @description Successful response */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        application: components["schemas"]["ProviderApplicationView"];
                    };
                };
            };
            /** @description Pactly API error */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "INVALID_APPLICATION";
                        message: string;
                        details: {
                            [key: string]: string;
                        };
                    } | {
                        /** @enum {string} */
                        code: "INVALID_APPLICATION";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "unauthorized" | "session_expired";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "APPLICATION_PENDING";
                        message: string;
                    } | {
                        /** @constant */
                        code: "ALREADY_A_PROVIDER";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    postMeProviderApplicationDepositPreview: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    priceAmount: string;
                    depositRateBps: number;
                } & {
                    [key: string]: unknown;
                };
            };
        };
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        deposit: {
                            amount: string;
                            asset: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "INVALID_APPLICATION";
                        message: string;
                        details: {
                            [key: string]: string;
                        };
                    } | {
                        /** @enum {string} */
                        code: "INVALID_APPLICATION";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "unauthorized" | "session_expired";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    postBookingsHold: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    providerId: string;
                    slotStartsAt: number;
                    tzOffsetMinutes?: number;
                    clientEmail?: string;
                    renewExpired?: boolean;
                    intakeAnswers?: {
                        [key: string]: string;
                    };
                } & {
                    [key: string]: unknown;
                };
            };
        };
        responses: {
            /** @description Successful response */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HoldSlotResult"];
                };
            };
            /** @description Pactly API error */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "invalid_request";
                        message: string;
                    } | {
                        /** @enum {string} */
                        code: "invalid_request";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "unauthorized" | "session_expired";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "PROVIDER_NOT_FOUND";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "BOOKINGS_PAUSED";
                        message: string;
                    } | {
                        /** @constant */
                        code: "SLOT_UNAVAILABLE";
                        message: string;
                    } | {
                        /** @constant */
                        code: "SLOT_TAKEN";
                        message: string;
                        details: {
                            sameDaySlots: number[];
                        };
                    } | {
                        /** @constant */
                        code: "PROVIDER_SELF_BOOKING";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "TOO_MANY_HOLDS";
                        message: string;
                    } | {
                        /** @enum {string} */
                        code: "RATE_LIMITED";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    postBookingsSeriesHold: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: {
            content: {
                "application/json": Record<string, never>;
            };
        };
        responses: {
            /** @description Successful response */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HoldSeriesResult"];
                };
            };
            /** @description Pactly API error */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "invalid_request";
                        message: string;
                    } | {
                        /** @constant */
                        code: "SERIES_TOO_LARGE";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "unauthorized" | "session_expired";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "PROVIDER_NOT_FOUND";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "BOOKINGS_PAUSED";
                        message: string;
                    } | {
                        /** @constant */
                        code: "SERIES_CONFLICT";
                        message: string;
                        details: {
                            conflicts: components["schemas"]["SeriesConflict"][];
                            dates: string[];
                        };
                    } | {
                        /** @constant */
                        code: "SLOT_UNAVAILABLE";
                        message: string;
                    } | {
                        /** @constant */
                        code: "SLOT_TAKEN";
                        message: string;
                        details: {
                            sameDaySlots: number[];
                        };
                    };
                };
            };
            /** @description Pactly API error */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "TOO_MANY_HOLDS";
                        message: string;
                    } | {
                        /** @enum {string} */
                        code: "RATE_LIMITED";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    getBookingsSeriesById: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["BookingSeriesView"];
                };
            };
            /** @description Pactly API error */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "invalid_request";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "unauthorized" | "session_expired";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "SERIES_NOT_FOUND";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "RATE_LIMITED";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    getBookingsSeriesByIdEndPreview: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SeriesEndPreview"];
                };
            };
            /** @description Pactly API error */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "invalid_request";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "unauthorized" | "session_expired";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "SERIES_NOT_FOUND";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "RATE_LIMITED";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    postBookingsSeriesByIdEndPreview: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SeriesEndPreview"];
                };
            };
            /** @description Pactly API error */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "invalid_request";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "unauthorized" | "session_expired";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "SERIES_NOT_FOUND";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "RATE_LIMITED";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    postBookingsSeriesByIdEnd: {
        parameters: {
            query?: never;
            header: {
                "x-pactly-assertion": string;
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: {
            content: {
                "application/json": Record<string, never>;
            };
        };
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["EndBookingSeriesResult"];
                };
            };
            /** @description Pactly API error */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "invalid_request";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "unauthorized" | "session_expired";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "ASSERTION_REQUIRED" | "ASSERTION_STALE";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "SERIES_NOT_FOUND";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "RATE_LIMITED";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    postBookingsSeriesByIdLock: {
        parameters: {
            query?: never;
            header?: {
                "Idempotency-Key"?: string;
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["LockSeriesResult"];
                };
            };
            /** @description Pactly API error */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "invalid_request";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "unauthorized" | "session_expired";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "SERIES_NOT_FOUND";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "SERIES_LOCK_UNSUPPORTED";
                        message: string;
                    } | {
                        /** @constant */
                        code: "SERIES_LOCK_SIGNER_REQUIRED";
                        message: string;
                    } | {
                        /** @constant */
                        code: "HOLD_EXPIRED";
                        message: string;
                    } | {
                        /** @constant */
                        code: "INTAKE_INCOMPLETE";
                        message: string;
                        details: {
                            questions: {
                                questionId: string;
                                label: string;
                            }[];
                        };
                    } | {
                        /** @constant */
                        code: "SLOT_IN_PAST";
                        message: string;
                    } | {
                        /** @constant */
                        code: "SERIES_CONFLICT";
                        message: string;
                        details: {
                            conflicts: components["schemas"]["SeriesConflict"][];
                            dates: string[];
                        };
                    } | {
                        /** @constant */
                        code: "BOOKING_STATE";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "RATE_LIMITED";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "SERIES_LOCK_UNAVAILABLE";
                        message: string;
                    };
                };
            };
        };
    };
    postBookingsByIdReschedule: {
        parameters: {
            query?: never;
            header?: {
                "Idempotency-Key"?: string;
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    slotStartsAt: number;
                } & {
                    [key: string]: unknown;
                };
            };
        };
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["BookingView"];
                };
            };
            /** @description Pactly API error */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "invalid_request";
                        message: string;
                    } | {
                        /** @enum {string} */
                        code: "invalid_request";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "unauthorized" | "session_expired";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "BOOKING_NOT_FOUND";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "CANCELLATION_WINDOW_CLOSED";
                        message: string;
                    } | {
                        /** @constant */
                        code: "SLOT_UNAVAILABLE";
                        message: string;
                    } | {
                        /** @constant */
                        code: "BOOKING_STATE";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "RATE_LIMITED";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    deleteBookingsByIdHold: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        ok: true;
                    };
                };
            };
            /** @description Pactly API error */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "invalid_request";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "unauthorized" | "session_expired";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "BOOKING_NOT_FOUND";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "HOLD_EXPIRED";
                        message: string;
                    } | {
                        /** @constant */
                        code: "BOOKING_STATE";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "RATE_LIMITED";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    postBookingsByIdLock: {
        parameters: {
            query?: never;
            header?: {
                "Idempotency-Key"?: string;
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: {
            content: {
                "application/json": {
                    rebuild?: boolean;
                    anchorQuoteId?: string | number;
                } & {
                    [key: string]: unknown;
                };
            };
        };
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["LockDepositResult"];
                };
            };
            /** @description Pactly API error */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "invalid_request";
                        message: string;
                    } | {
                        /** @enum {string} */
                        code: "invalid_request";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "unauthorized" | "session_expired";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "BOOKING_NOT_FOUND";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "HOLD_EXPIRED";
                        message: string;
                    } | {
                        /** @constant */
                        code: "INTAKE_INCOMPLETE";
                        message: string;
                        details: {
                            questions: {
                                questionId: string;
                                label: string;
                            }[];
                        };
                    } | {
                        code: string;
                        message: string;
                    } | {
                        /** @constant */
                        code: "DEPLOY_IN_FLIGHT";
                        message: string;
                        details: {
                            bookingId: string;
                        };
                    } | {
                        /** @constant */
                        code: "BOOKING_STATE";
                        message: string;
                    } | {
                        /** @constant */
                        code: "SHORT_DEPOSIT";
                        message: string;
                        details: {
                            receivedAmount: string;
                            requiredAmount: string;
                            asset: string;
                            fiatAmount?: string;
                            fiatAsset?: string;
                            creditedAmount?: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "RATE_LIMITED";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        code: string;
                        message: string;
                    };
                };
            };
        };
    };
    postBookingsByIdFund: {
        parameters: {
            query?: never;
            header: {
                "x-pactly-assertion": string;
                "Idempotency-Key"?: string;
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        unsignedXdr: string;
                    };
                };
            };
            /** @description Pactly API error */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "invalid_request";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "unauthorized" | "session_expired";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "ASSERTION_REQUIRED" | "ASSERTION_STALE";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "BOOKING_NOT_FOUND";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "HOLD_EXPIRED";
                        message: string;
                    } | {
                        /** @constant */
                        code: "BOOKING_STATE";
                        message: string;
                    } | {
                        /** @constant */
                        code: "DEPOSIT_LANDED";
                        message: string;
                        details: {
                            bookingId: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "RATE_LIMITED";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "ESCROW_UNAVAILABLE";
                        message: string;
                    } | {
                        /** @constant */
                        code: "DEPOSIT_STATUS_UNAVAILABLE";
                        message: string;
                    };
                };
            };
        };
    };
    postBookingsByIdSubmit: {
        parameters: {
            query?: never;
            header?: {
                "Idempotency-Key"?: string;
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    signedXdr: string;
                } & {
                    [key: string]: unknown;
                };
            };
        };
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SubmitTransactionResult"];
                };
            };
            /** @description Pactly API error */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "invalid_request";
                        message: string;
                    } | {
                        /** @enum {string} */
                        code: "invalid_request";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "unauthorized" | "session_expired";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "BOOKING_NOT_FOUND";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "XDR_MISMATCH";
                        message: string;
                    } | {
                        /** @constant */
                        code: "DISPUTE_WINDOW_CLOSED";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "RATE_LIMITED";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    getBookingsById: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["BookingView"];
                };
            };
            /** @description Pactly API error */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "invalid_request";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "unauthorized" | "session_expired";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "BOOKING_NOT_FOUND";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "RATE_LIMITED";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    postBookingsByIdReview: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    rating: number;
                    comment: string;
                } & {
                    [key: string]: unknown;
                };
            };
        };
        responses: {
            /** @description Successful response */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        review: components["schemas"]["ReviewView"];
                    };
                };
            };
            /** @description Pactly API error */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "invalid_request";
                        message: string;
                    } | {
                        /** @constant */
                        code: "INVALID_REVIEW";
                        message: string;
                        details: {
                            [key: string]: string;
                        };
                    } | {
                        /** @enum {string} */
                        code: "INVALID_REVIEW";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "unauthorized" | "session_expired";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "BOOKING_NOT_FOUND";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "BOOKING_NOT_RELEASED";
                        message: string;
                    } | {
                        /** @constant */
                        code: "REVIEW_EXISTS";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "RATE_LIMITED";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    postReviewsByIdReply: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: {
            content: {
                "application/json": Record<string, never>;
            };
        };
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        review: components["schemas"]["ReviewView"];
                    };
                };
            };
            /** @description Pactly API error */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "invalid_request";
                        message: string;
                    } | {
                        /** @constant */
                        code: "INVALID_REPLY";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "unauthorized" | "session_expired";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "REVIEW_FORBIDDEN";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "REVIEW_NOT_FOUND";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "REPLY_EXISTS";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    postReviewsByIdReport: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: {
            content: {
                "application/json": Record<string, never>;
            };
        };
        responses: {
            /** @description Successful response */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        reportId: string;
                    };
                };
            };
            /** @description Pactly API error */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "invalid_request";
                        message: string;
                    } | {
                        /** @constant */
                        code: "INVALID_REASON";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "unauthorized" | "session_expired";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "REVIEW_NOT_FOUND";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "REPORT_EXISTS";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    postBookingsByIdSilenceReminder: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: {
            content: {
                "application/json": {
                    silenced?: boolean;
                } & {
                    [key: string]: unknown;
                };
            };
        };
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        ok: true;
                        silenced: unknown;
                    };
                };
            };
            /** @description Pactly API error */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "invalid_request";
                        message: string;
                    } | {
                        /** @enum {string} */
                        code: "invalid_request";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "unauthorized" | "session_expired";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "BOOKING_NOT_FOUND";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "RATE_LIMITED";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    postBookingsByIdReconcile: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["BookingView"];
                };
            };
            /** @description Pactly API error */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "invalid_request";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "unauthorized" | "session_expired";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "BOOKING_NOT_FOUND";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "BOOKING_STATE";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "RECONCILE_RATE_LIMITED";
                        message: string;
                    } | {
                        /** @enum {string} */
                        code: "RATE_LIMITED";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    getBookingsByIdIcs: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "text/calendar": string;
                };
            };
            /** @description Pactly API error */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "invalid_request";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "unauthorized" | "session_expired";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "BOOKING_NOT_FOUND";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "BOOKING_STATE";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "RATE_LIMITED";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    postBookingsByIdAnchorChallenge: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["BeginAnchorSep10Result"];
                };
            };
            /** @description Pactly API error */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "invalid_request";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "unauthorized" | "session_expired";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "RATE_LIMITED";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    postBookingsByIdAnchorVerify: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    signedXdr: string;
                } & {
                    [key: string]: unknown;
                };
            };
        };
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        ok: true;
                    };
                };
            };
            /** @description Pactly API error */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "invalid_request";
                        message: string;
                    } | {
                        /** @enum {string} */
                        code: "invalid_request";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "unauthorized" | "session_expired";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "RATE_LIMITED";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    getBookingsByIdDepositLocal: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["LocalDepositView"];
                };
            };
            /** @description Pactly API error */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "invalid_request";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "unauthorized" | "session_expired";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "RATE_LIMITED";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    postBookingsByIdDepositLocal: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: {
            content: {
                "application/json": {
                    quote?: {
                        amount: string;
                        quotedAt: number;
                        maxAgeSeconds?: number;
                        fiat: {
                            amount: string;
                            currency?: string;
                        } & {
                            [key: string]: unknown;
                        };
                    } & {
                        [key: string]: unknown;
                    };
                } & {
                    [key: string]: unknown;
                };
            };
        };
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        needsTrustline: true;
                        unsignedXdr: string;
                    } | {
                        /** @constant */
                        needsTrustline?: false;
                        status: components["schemas"]["LocalDepositUiStatus"];
                        statusLabel: string;
                        rail: components["schemas"]["LocalDepositRail"];
                        interactiveUrl?: string;
                        bankDetails: components["schemas"]["BankDetails"];
                        moreInfoUrl?: string;
                        expiresAt?: number;
                        holdExpiresAt: null | number;
                        sandbox: boolean;
                        stale?: boolean;
                        reason?: string;
                        needsReauth?: boolean;
                        amountIn?: string;
                        amountOut?: string;
                        amountFee?: string;
                        amountInAsset?: string;
                        amountOutAsset?: string;
                        amountFeeAsset?: string;
                        sellAmount?: string;
                        quoteExpiresAt?: number;
                        indicative?: boolean;
                        needsNewQuote?: boolean;
                        shortfall?: boolean;
                    };
                };
            };
            /** @description Pactly API error */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "invalid_request";
                        message: string;
                    } | {
                        /** @enum {string} */
                        code: "invalid_request";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "unauthorized" | "session_expired";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        needsIdentity: true;
                        fields: components["schemas"]["Sep12Field"][];
                        existing: {
                            [key: string]: unknown;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "RATE_LIMITED";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    postBookingsByIdDepositLocalInteractive: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: {
            content: {
                "application/json": Record<string, never>;
            };
        };
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        needsTrustline: true;
                        unsignedXdr: string;
                    } | {
                        /** @constant */
                        needsTrustline?: false;
                        status: components["schemas"]["LocalDepositUiStatus"];
                        statusLabel: string;
                        rail: components["schemas"]["LocalDepositRail"];
                        interactiveUrl?: string;
                        bankDetails: components["schemas"]["BankDetails"];
                        moreInfoUrl?: string;
                        expiresAt?: number;
                        holdExpiresAt: null | number;
                        sandbox: boolean;
                        stale?: boolean;
                        reason?: string;
                        needsReauth?: boolean;
                        amountIn?: string;
                        amountOut?: string;
                        amountFee?: string;
                        amountInAsset?: string;
                        amountOutAsset?: string;
                        amountFeeAsset?: string;
                        sellAmount?: string;
                        quoteExpiresAt?: number;
                        indicative?: boolean;
                        needsNewQuote?: boolean;
                        shortfall?: boolean;
                    };
                };
            };
            /** @description Pactly API error */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "invalid_request";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "unauthorized" | "session_expired";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        needsIdentity: true;
                        fields: components["schemas"]["Sep12Field"][];
                        existing: {
                            [key: string]: unknown;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "RATE_LIMITED";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    postBookingsByIdDepositLocalRetry: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        needsTrustline: true;
                        unsignedXdr: string;
                    } | {
                        /** @constant */
                        needsTrustline?: false;
                        status: components["schemas"]["LocalDepositUiStatus"];
                        statusLabel: string;
                        rail: components["schemas"]["LocalDepositRail"];
                        interactiveUrl?: string;
                        bankDetails: components["schemas"]["BankDetails"];
                        moreInfoUrl?: string;
                        expiresAt?: number;
                        holdExpiresAt: null | number;
                        sandbox: boolean;
                        stale?: boolean;
                        reason?: string;
                        needsReauth?: boolean;
                        amountIn?: string;
                        amountOut?: string;
                        amountFee?: string;
                        amountInAsset?: string;
                        amountOutAsset?: string;
                        amountFeeAsset?: string;
                        sellAmount?: string;
                        quoteExpiresAt?: number;
                        indicative?: boolean;
                        needsNewQuote?: boolean;
                        shortfall?: boolean;
                    };
                };
            };
            /** @description Pactly API error */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "invalid_request";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "unauthorized" | "session_expired";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        needsIdentity: true;
                        fields: components["schemas"]["Sep12Field"][];
                        existing: {
                            [key: string]: unknown;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "RATE_LIMITED";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    postBookingsByIdDepositLocalTrustline: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    signedXdr: string;
                    quote?: {
                        amount: string;
                        quotedAt: number;
                        maxAgeSeconds?: number;
                        fiat: {
                            amount: string;
                            currency?: string;
                        } & {
                            [key: string]: unknown;
                        };
                    } & {
                        [key: string]: unknown;
                    };
                } & {
                    [key: string]: unknown;
                };
            };
        };
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        needsTrustline: true;
                        unsignedXdr: string;
                    } | {
                        /** @constant */
                        needsTrustline?: false;
                        status: components["schemas"]["LocalDepositUiStatus"];
                        statusLabel: string;
                        rail: components["schemas"]["LocalDepositRail"];
                        interactiveUrl?: string;
                        bankDetails: components["schemas"]["BankDetails"];
                        moreInfoUrl?: string;
                        expiresAt?: number;
                        holdExpiresAt: null | number;
                        sandbox: boolean;
                        stale?: boolean;
                        reason?: string;
                        needsReauth?: boolean;
                        amountIn?: string;
                        amountOut?: string;
                        amountFee?: string;
                        amountInAsset?: string;
                        amountOutAsset?: string;
                        amountFeeAsset?: string;
                        sellAmount?: string;
                        quoteExpiresAt?: number;
                        indicative?: boolean;
                        needsNewQuote?: boolean;
                        shortfall?: boolean;
                    };
                };
            };
            /** @description Pactly API error */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "invalid_request";
                        message: string;
                    } | {
                        /** @enum {string} */
                        code: "invalid_request";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "unauthorized" | "session_expired";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        needsIdentity: true;
                        fields: components["schemas"]["Sep12Field"][];
                        existing: {
                            [key: string]: unknown;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "RATE_LIMITED";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    postBookingsByIdDepositLocalSimulate: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["LocalDepositView"];
                };
            };
            /** @description Pactly API error */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "invalid_request";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "unauthorized" | "session_expired";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "RATE_LIMITED";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    getBookingsByIdDepositLocalIdentity: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        status: "PENDING" | "ACCEPTED" | "NEEDS_INFO" | "PROCESSING" | "REJECTED";
                        fields: components["schemas"]["Sep12Field"][];
                        existing: {
                            [key: string]: unknown;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "invalid_request";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "unauthorized" | "session_expired";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "RATE_LIMITED";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    postBookingsByIdDepositLocalIdentity: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: {
            content: {
                "application/json": Record<string, never>;
            };
        };
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        needsTrustline: true;
                        unsignedXdr: string;
                    } | {
                        /** @constant */
                        needsTrustline?: false;
                        status: components["schemas"]["LocalDepositUiStatus"];
                        statusLabel: string;
                        rail: components["schemas"]["LocalDepositRail"];
                        interactiveUrl?: string;
                        bankDetails: components["schemas"]["BankDetails"];
                        moreInfoUrl?: string;
                        expiresAt?: number;
                        holdExpiresAt: null | number;
                        sandbox: boolean;
                        stale?: boolean;
                        reason?: string;
                        needsReauth?: boolean;
                        amountIn?: string;
                        amountOut?: string;
                        amountFee?: string;
                        amountInAsset?: string;
                        amountOutAsset?: string;
                        amountFeeAsset?: string;
                        sellAmount?: string;
                        quoteExpiresAt?: number;
                        indicative?: boolean;
                        needsNewQuote?: boolean;
                        shortfall?: boolean;
                    };
                };
            };
            /** @description Pactly API error */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "invalid_request";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "unauthorized" | "session_expired";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        needsIdentity: true;
                        fields: components["schemas"]["Sep12Field"][];
                        existing: {
                            [key: string]: unknown;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "RATE_LIMITED";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    getMeBookings: {
        parameters: {
            query?: {
                limit?: string;
                cursor?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        items: components["schemas"]["ClientBookingListItem"][];
                        nextCursor: null | string;
                        bookings: components["schemas"]["ClientBookingListItem"][];
                    };
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "unauthorized" | "session_expired";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "RATE_LIMITED";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    getMeEvents: {
        parameters: {
            query?: {
                limit?: string;
                cursor?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        items: ({
                            walletAddress: string;
                            id: string;
                            createdAt: number;
                            bookingId: string;
                            type: "lock" | "release" | "dispute" | "resolve" | "deposit-received" | "funds-available";
                        } | {
                            id: string;
                            walletAddress: string;
                            providerProfileId: string;
                            slotId: null | string;
                            slotStartsAt: number;
                            date: string;
                            /** @constant */
                            type: "waitlist-offer";
                            offerExpiresAt: number;
                            createdAt: number;
                        })[];
                        nextCursor: null | string;
                        events: ({
                            walletAddress: string;
                            id: string;
                            createdAt: number;
                            bookingId: string;
                            type: "lock" | "release" | "dispute" | "resolve" | "deposit-received" | "funds-available";
                        } | {
                            id: string;
                            walletAddress: string;
                            providerProfileId: string;
                            slotId: null | string;
                            slotStartsAt: number;
                            date: string;
                            /** @constant */
                            type: "waitlist-offer";
                            offerExpiresAt: number;
                            createdAt: number;
                        })[];
                    };
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "unauthorized" | "session_expired";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    getMeStream: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": string;
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "STREAM_UNAVAILABLE";
                        message: string;
                    };
                };
            };
        };
    };
    getBookingsByIdStream: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": string;
                };
            };
            /** @description Pactly API error */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "invalid_request";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "BOOKING_NOT_FOUND";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "RATE_LIMITED";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "STREAM_UNAVAILABLE";
                        message: string;
                    };
                };
            };
        };
    };
    getMeNotificationsPreferences: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["NotificationPreferencesView"];
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "unauthorized" | "session_expired";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    putMeNotificationsPreferences: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: {
            content: {
                "application/json": Record<string, never>;
            };
        };
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["NotificationPreferencesView"];
                };
            };
            /** @description Pactly API error */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "invalid_request";
                        message: string;
                    } | {
                        /** @constant */
                        code: "INVALID_KIND";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "unauthorized" | "session_expired";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    getMeNotificationPreferences: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["NotificationPreferencesView"];
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "unauthorized" | "session_expired";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    putMeNotificationPreferences: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: {
            content: {
                "application/json": Record<string, never>;
            };
        };
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["NotificationPreferencesView"];
                };
            };
            /** @description Pactly API error */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "invalid_request";
                        message: string;
                    } | {
                        /** @constant */
                        code: "INVALID_KIND";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "unauthorized" | "session_expired";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    getNotificationsUnsubscribe: {
        parameters: {
            query?: {
                token?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        walletAddress: string;
                        preferences: {
                            released: boolean;
                            deposit_locked: boolean;
                            approval_needed: boolean;
                            dispute_opened: boolean;
                            dispute_resolved: boolean;
                            reminder: boolean;
                            hold_about_to_end: boolean;
                            slot_offered: boolean;
                        };
                        /** @constant */
                        ok: true;
                    };
                };
            };
            /** @description Pactly API error */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "INVALID_TOKEN";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    getMeProviderBookingsExport: {
        parameters: {
            query?: {
                from?: string;
                to?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "text/csv": string;
                };
            };
            /** @description Pactly API error */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "INVALID_RANGE";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "unauthorized" | "session_expired";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "NOT_A_PROVIDER";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    getMeProviderStaff: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        staff: components["schemas"]["StaffListItem"][];
                    };
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "unauthorized" | "session_expired";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    postMeProviderStaff: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: {
            content: {
                "application/json": Record<string, never>;
            };
        };
        responses: {
            /** @description Successful response */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        staff: components["schemas"]["StaffView"];
                    };
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "unauthorized" | "session_expired";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    patchMeProviderStaffById: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: {
            content: {
                "application/json": Record<string, never>;
            };
        };
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["UpdateStaffResult"];
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "unauthorized" | "session_expired";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    putMeProviderStaffByIdAvailability: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: {
            content: {
                "application/json": Record<string, never>;
            };
        };
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        staff: components["schemas"]["StaffListItem"];
                    };
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "unauthorized" | "session_expired";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    getMeStaffBookings: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        bookings: components["schemas"]["StaffBookingItem"][];
                    };
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "unauthorized" | "session_expired";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    getMeProviderBookings: {
        parameters: {
            query?: {
                limit?: string;
                cursor?: string;
                staffId?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        items: components["schemas"]["ProviderBookingListItem"][];
                        nextCursor: null | string;
                        bookings: components["schemas"]["ProviderBookingListItem"][];
                        trustline: components["schemas"]["ProviderTrustlineStatus"];
                    };
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "unauthorized" | "session_expired";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "NOT_A_PROVIDER";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    postMeProviderAnchorChallenge: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["BeginAnchorSep10Result"];
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "unauthorized" | "session_expired";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    postMeProviderAnchorVerify: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    signedXdr: string;
                } & {
                    [key: string]: unknown;
                };
            };
        };
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        ok: true;
                    };
                };
            };
            /** @description Pactly API error */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "invalid_request";
                        message: string;
                    } | {
                        /** @enum {string} */
                        code: "invalid_request";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "unauthorized" | "session_expired";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    getMeProviderCashOutBalance: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CashOutBalanceView"];
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "unauthorized" | "session_expired";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    getMeProviderCashOuts: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        cashOuts: components["schemas"]["CashOutView"][];
                    };
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "unauthorized" | "session_expired";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    postMeProviderCashOut: {
        parameters: {
            query?: never;
            header?: {
                "Idempotency-Key"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    amount: string;
                } & {
                    [key: string]: unknown;
                };
            };
        };
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["StartCashOutResultOrIdentity"];
                };
            };
            /** @description Pactly API error */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "invalid_request";
                        message: string;
                    } | {
                        /** @enum {string} */
                        code: "invalid_request";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "unauthorized" | "session_expired";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    getMeProviderCashOutIdentity: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        status: "PENDING" | "ACCEPTED" | "NEEDS_INFO" | "PROCESSING" | "REJECTED";
                        fields: components["schemas"]["Sep12Field"][];
                        existing: {
                            [key: string]: unknown;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "unauthorized" | "session_expired";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    postMeProviderCashOutIdentity: {
        parameters: {
            query?: never;
            header?: {
                "Idempotency-Key"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: {
            content: {
                "application/json": Record<string, never>;
            };
        };
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["StartCashOutResult"];
                };
            };
            /** @description Pactly API error */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "invalid_request";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "unauthorized" | "session_expired";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        needsIdentity: true;
                        fields: components["schemas"]["Sep12Field"][];
                        existing: {
                            [key: string]: unknown;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    postMeProviderCashOutByIdSubmit: {
        parameters: {
            query?: never;
            header?: {
                "Idempotency-Key"?: string;
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    signedXdr: string;
                } & {
                    [key: string]: unknown;
                };
            };
        };
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CashOutView"];
                };
            };
            /** @description Pactly API error */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "invalid_request";
                        message: string;
                    } | {
                        /** @enum {string} */
                        code: "invalid_request";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "unauthorized" | "session_expired";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    postMeProviderCashOutByIdResume: {
        parameters: {
            query?: never;
            header?: {
                "Idempotency-Key"?: string;
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["StartCashOutResult"];
                };
            };
            /** @description Pactly API error */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "invalid_request";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "unauthorized" | "session_expired";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    postMeProviderCashOutByIdCancel: {
        parameters: {
            query?: never;
            header?: {
                "Idempotency-Key"?: string;
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CashOutView"];
                };
            };
            /** @description Pactly API error */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "invalid_request";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "unauthorized" | "session_expired";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    getMeProviderCashOutById: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CashOutView"];
                };
            };
            /** @description Pactly API error */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "invalid_request";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "unauthorized" | "session_expired";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    postMeProviderCashOutByIdReconcile: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CashOutView"];
                };
            };
            /** @description Pactly API error */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "invalid_request";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "unauthorized" | "session_expired";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "CASH_OUT_NOT_FOUND";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "CASH_OUT_STATE";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "RECONCILE_RATE_LIMITED";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    postMeProviderCashOutByIdCheck: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CashOutView"];
                };
            };
            /** @description Pactly API error */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "invalid_request";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "unauthorized" | "session_expired";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "CASH_OUT_NOT_FOUND";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "CASH_OUT_STATE";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "RECONCILE_RATE_LIMITED";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    postBookingsByIdComplete: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["UnsignedTransaction"];
                };
            };
            /** @description Pactly API error */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "invalid_request";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "unauthorized" | "session_expired";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "BOOKING_NOT_FOUND";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "ACTION_PENDING";
                        message: string;
                    } | {
                        /** @constant */
                        code: "BOOKING_STATE";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "RATE_LIMITED";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    postBookingsByIdDecline: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        ok: true;
                    };
                };
            };
            /** @description Pactly API error */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "invalid_request";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "unauthorized" | "session_expired";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "BOOKING_NOT_FOUND";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "BOOKING_STATE";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "RATE_LIMITED";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    postBookingsByIdApprove: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["UnsignedTransaction"];
                };
            };
            /** @description Pactly API error */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "invalid_request";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "unauthorized" | "session_expired";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "BOOKING_NOT_FOUND";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "ACTION_PENDING";
                        message: string;
                    } | {
                        /** @constant */
                        code: "BOOKING_STATE";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "RATE_LIMITED";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    postBookingsByIdRelease: {
        parameters: {
            query?: never;
            header: {
                "x-pactly-assertion": string;
                "Idempotency-Key"?: string;
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ReleaseDepositResult"];
                };
            };
            /** @description Pactly API error */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "invalid_request";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "unauthorized" | "session_expired";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "ASSERTION_REQUIRED" | "ASSERTION_STALE";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "BOOKING_NOT_FOUND";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "ACTION_PENDING";
                        message: string;
                    } | {
                        /** @constant */
                        code: "BOOKING_STATE";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "RATE_LIMITED";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    postBookingsByIdDispute: {
        parameters: {
            query?: never;
            header: {
                "x-pactly-assertion": string;
                "Idempotency-Key"?: string;
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    reason: string;
                    note?: string;
                    evidenceHash?: string;
                } & {
                    [key: string]: unknown;
                };
            };
        };
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["OpenDisputeResult"];
                };
            };
            /** @description Pactly API error */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "invalid_request";
                        message: string;
                    } | {
                        /** @constant */
                        code: "INVALID_REASON";
                        message: string;
                    } | {
                        /** @enum {string} */
                        code: "invalid_request";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "unauthorized" | "session_expired";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "ASSERTION_REQUIRED" | "ASSERTION_STALE";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "BOOKING_NOT_FOUND";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "DISPUTE_WINDOW_CLOSED";
                        message: string;
                    } | {
                        /** @constant */
                        code: "ACTION_PENDING";
                        message: string;
                    } | {
                        /** @constant */
                        code: "DEPOSIT_RELEASED";
                        message: string;
                    } | {
                        /** @constant */
                        code: "BOOKING_STATE";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "RATE_LIMITED";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    postAdminBookingsByIdResolve: {
        parameters: {
            query?: never;
            header: {
                "x-pactly-assertion": string;
                "Idempotency-Key"?: string;
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    /** @enum {string} */
                    outcome: "refund-client" | "pay-provider";
                    reason?: string;
                } & {
                    [key: string]: unknown;
                };
            };
        };
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ResolveBookingDisputeResult"];
                };
            };
            /** @description Pactly API error */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "invalid_request";
                        message: string;
                    } | {
                        /** @constant */
                        code: "invalid_request";
                        message: string;
                        fields: {
                            [key: string]: string;
                        };
                    } | {
                        /** @enum {string} */
                        code: "invalid_request";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "unauthorized" | "session_expired";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "NOT_DISPUTE_RESOLVER";
                        message: string;
                    } | {
                        /** @enum {string} */
                        code: "ASSERTION_REQUIRED" | "ASSERTION_STALE";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "BOOKING_NOT_FOUND";
                        message: string;
                    } | {
                        /** @enum {string} */
                        code: "NOT_ADMIN";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "ACTION_PENDING";
                        message: string;
                    } | {
                        /** @constant */
                        code: "BOOKING_STATE";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    getAdminDisputes: {
        parameters: {
            query?: {
                limit?: string;
                cursor?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        items: components["schemas"]["AdminDisputeListItem"][];
                        nextCursor: null | string;
                        disputes: components["schemas"]["AdminDisputeListItem"][];
                        pending: components["schemas"]["PendingDisputeListItem"][];
                    };
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "unauthorized" | "session_expired";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "NOT_ADMIN";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    getAdminEscrowAnomalies: {
        parameters: {
            query?: {
                state?: string;
                kind?: string;
                bookingId?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        anomalies: {
                            id: string;
                            note: null | string;
                            bookingId: null | string;
                            reason: string;
                            kind: string;
                            lastSeenAt: number;
                            contractId: string;
                            firstSeenAt: number;
                            ledgerSeq: null | string;
                            occurrences: number;
                            resolvedAt: null | number;
                            acknowledgedAt: null | number;
                            acknowledgedBy: null | string;
                        }[];
                    };
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "unauthorized" | "session_expired";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "NOT_ADMIN";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    postAdminEscrowAnomaliesByIdAcknowledge: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: {
            content: {
                "application/json": Record<string, never>;
            };
        };
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        acknowledged: true;
                    };
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "unauthorized" | "session_expired";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "ANOMALY_NOT_FOUND";
                        message: string;
                    } | {
                        /** @enum {string} */
                        code: "NOT_ADMIN";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    getAdminBookingsConflicts: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        conflicts: {
                            bookingId: string;
                            slotId: null | string;
                            contractId: null | string;
                            depositAmount: string;
                            escrowState: null | "locked" | "disputed" | "released" | "refunded";
                            conflictedAt: null | number;
                            otherBookingIds: string[];
                        }[];
                    };
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "unauthorized" | "session_expired";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "NOT_ADMIN";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    getAdminApplications: {
        parameters: {
            query?: {
                limit?: string;
                cursor?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        items: components["schemas"]["AdminProviderApplicationView"][];
                        nextCursor: null | string;
                        applications: components["schemas"]["AdminProviderApplicationView"][];
                    };
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "unauthorized" | "session_expired";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "NOT_ADMIN";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    getAdminAudit: {
        parameters: {
            query?: {
                limit?: string;
                cursor?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        items: {
                            id: string;
                            reason: null | string;
                            decidedAt: number;
                            adminWallet: string;
                            action: "approve-application" | "reject-application" | "resolve-dispute" | "reconcile-booking" | "recheck-submission" | "release-hold" | "acknowledge-anomaly";
                            targetId: string;
                        }[];
                        nextCursor: null | string;
                        audit: {
                            id: string;
                            reason: null | string;
                            decidedAt: number;
                            adminWallet: string;
                            action: "approve-application" | "reject-application" | "resolve-dispute" | "reconcile-booking" | "recheck-submission" | "release-hold" | "acknowledge-anomaly";
                            targetId: string;
                        }[];
                    };
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "unauthorized" | "session_expired";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "NOT_ADMIN";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    getAdminOperations: {
        parameters: {
            query?: {
                cause?: string;
                page?: string;
                limit?: string;
                shop?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AdminOperationsView"];
                };
            };
            /** @description Pactly API error */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "INVALID_CAUSE";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "unauthorized" | "session_expired";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "NOT_ADMIN";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    postAdminOperationsBookingsByIdReconcile: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: {
            content: {
                "application/json": Record<string, never>;
            };
        };
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        applied: number;
                        duplicates: number;
                        anomalies: number;
                        skipped: number;
                    };
                };
            };
            /** @description Pactly API error */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "invalid_request";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "unauthorized" | "session_expired";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "BOOKING_NOT_FOUND";
                        message: string;
                    } | {
                        /** @enum {string} */
                        code: "NOT_ADMIN";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "RECONCILE_UNAVAILABLE";
                        message: string;
                    };
                };
            };
        };
    };
    postAdminOperationsBookingsByIdRecheckSubmission: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: {
            content: {
                "application/json": Record<string, never>;
            };
        };
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        applied: number;
                        duplicates: number;
                        anomalies: number;
                        skipped: number;
                    };
                };
            };
            /** @description Pactly API error */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "invalid_request";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "unauthorized" | "session_expired";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "BOOKING_NOT_FOUND";
                        message: string;
                    } | {
                        /** @enum {string} */
                        code: "NOT_ADMIN";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "RECONCILE_UNAVAILABLE";
                        message: string;
                    };
                };
            };
        };
    };
    postAdminOperationsBookingsByIdReleaseHold: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: {
            content: {
                "application/json": Record<string, never>;
            };
        };
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        ok: true;
                    };
                };
            };
            /** @description Pactly API error */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "invalid_request";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "unauthorized" | "session_expired";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "BOOKING_NOT_FOUND";
                        message: string;
                    } | {
                        /** @enum {string} */
                        code: "NOT_ADMIN";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "BOOKING_STATE";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    postAdminOperationsAnomaliesByIdAcknowledge: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: {
            content: {
                "application/json": Record<string, never>;
            };
        };
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        anomaly: {
                            status: "open" | "acknowledged";
                            id: string;
                            createdAt: number;
                            note: null | string;
                            bookingId: string;
                            reason: string;
                            contractId: string;
                            ledgerSeq: string;
                            acknowledgedAt: null | number;
                            acknowledgedBy: null | string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "invalid_request";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "unauthorized" | "session_expired";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "ANOMALY_NOT_FOUND";
                        message: string;
                    } | {
                        /** @enum {string} */
                        code: "NOT_ADMIN";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    getAdminBalancePaymentsDuplicates: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        duplicates: components["schemas"]["DuplicateBalancePayment"][];
                    };
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "unauthorized" | "session_expired";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "NOT_ADMIN";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "PAYMENT_UNAVAILABLE";
                        message: string;
                    };
                };
            };
        };
    };
    getAdminAuditHead: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        head: null | components["schemas"]["AuditHead"];
                    };
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "unauthorized" | "session_expired";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "NOT_ADMIN";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    getAdminBookingsByIdAudit: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        entries: {
                            detail: unknown;
                            createdAt: number;
                            txHash: null | string;
                            action: string;
                            targetId: null | string;
                            seq: number;
                            actorWallet: null | string;
                            role: "client" | "provider" | "admin" | "server" | "system";
                            targetType: null | "provider" | "cash-out" | "booking" | "application" | "category" | "anomaly";
                            requestId: null | string;
                            prevHash: string;
                            hash: string;
                        }[];
                        nextAfter: null | number;
                    };
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "unauthorized" | "session_expired";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "NOT_ADMIN";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    getBookingsByIdAudit: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        entries: {
                            action: string;
                            role: "client" | "provider" | "admin" | "server" | "system";
                            txHash: null | string;
                            createdAt: number;
                        }[];
                        nextAfter: null | number;
                    };
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "unauthorized" | "session_expired";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "BOOKING_NOT_FOUND";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "RATE_LIMITED";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    getAdminJobs: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        jobs: components["schemas"]["JobStatus2"][];
                        refusedTransitions: components["schemas"]["RefusedTransitionCounts"];
                    };
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "unauthorized" | "session_expired";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "NOT_ADMIN";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    postAdminApplicationsByIdDecide: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    /** @enum {string} */
                    outcome: "approve" | "reject";
                    reason?: string;
                } & {
                    [key: string]: unknown;
                };
            };
        };
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        application: components["schemas"]["AdminProviderApplicationView"];
                    };
                };
            };
            /** @description Pactly API error */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "invalid_request";
                        message: string;
                    } | {
                        /** @constant */
                        code: "INVALID_APPLICATION";
                        message: string;
                        details: {
                            [key: string]: string;
                        };
                    } | {
                        /** @enum {string} */
                        code: "invalid_request";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "unauthorized" | "session_expired";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "APPLICATION_NOT_FOUND";
                        message: string;
                    } | {
                        /** @enum {string} */
                        code: "NOT_ADMIN";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        code: string;
                        message: string;
                    } | {
                        /** @constant */
                        code: "APPLICATION_DECIDED";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        code: string;
                        message: string;
                    };
                };
            };
        };
    };
    putAdminApplicationsByIdNote: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    note: string | null;
                } & {
                    [key: string]: unknown;
                };
            };
        };
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        application: components["schemas"]["AdminProviderApplicationView"];
                    };
                };
            };
            /** @description Pactly API error */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "invalid_request";
                        message: string;
                    } | {
                        /** @constant */
                        code: "INVALID_NOTE";
                        message: string;
                        details: {
                            [key: string]: string;
                        };
                    } | {
                        /** @enum {string} */
                        code: "invalid_request";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "unauthorized" | "session_expired";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "APPLICATION_NOT_FOUND";
                        message: string;
                    } | {
                        /** @enum {string} */
                        code: "NOT_ADMIN";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "APPLICATION_DECIDED";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    getAdminReviewReports: {
        parameters: {
            query?: {
                limit?: string;
                offset?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        reports: components["schemas"]["ReviewReportListItem"][];
                    };
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "unauthorized" | "session_expired";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "NOT_ADMIN";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    postAdminReviewsByIdHide: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: {
            content: {
                "application/json": Record<string, never>;
            };
        };
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        hidden: true;
                    };
                };
            };
            /** @description Pactly API error */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "invalid_request";
                        message: string;
                    } | {
                        /** @constant */
                        code: "INVALID_REASON";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "unauthorized" | "session_expired";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "REVIEW_NOT_FOUND";
                        message: string;
                    } | {
                        /** @enum {string} */
                        code: "NOT_ADMIN";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    postAdminReviewsByIdUnhide: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        hidden: false;
                    };
                };
            };
            /** @description Pactly API error */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "invalid_request";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "unauthorized" | "session_expired";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "REVIEW_NOT_FOUND";
                        message: string;
                    } | {
                        /** @enum {string} */
                        code: "NOT_ADMIN";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    postAdminProvidersByIdSuspend: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    reason: string;
                } & {
                    [key: string]: unknown;
                };
            };
        };
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        profile: components["schemas"]["ProviderProfileView"];
                    };
                };
            };
            /** @description Pactly API error */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "invalid_request";
                        message: string;
                    } | {
                        /** @constant */
                        code: "INVALID_SUSPENSION_REASON";
                        message: string;
                        details: {
                            [key: string]: string;
                        };
                    } | {
                        /** @enum {string} */
                        code: "INVALID_SUSPENSION_REASON";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "unauthorized" | "session_expired";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "PROVIDER_NOT_FOUND";
                        message: string;
                    } | {
                        /** @enum {string} */
                        code: "NOT_ADMIN";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "PROVIDER_NOT_APPROVED";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    postAdminProvidersByIdUnsuspend: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        profile: components["schemas"]["ProviderProfileView"];
                    };
                };
            };
            /** @description Pactly API error */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "invalid_request";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "unauthorized" | "session_expired";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "PROVIDER_NOT_FOUND";
                        message: string;
                    } | {
                        /** @enum {string} */
                        code: "NOT_ADMIN";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "PROVIDER_NOT_APPROVED";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    postBookingsByIdBalancePay: {
        parameters: {
            query?: never;
            header?: {
                "Idempotency-Key"?: string;
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["BuildBalancePaymentResult"];
                };
            };
            /** @description Pactly API error */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "invalid_request";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "unauthorized" | "session_expired";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "BOOKING_NOT_FOUND";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "NOTHING_TO_PAY";
                        message: string;
                    } | {
                        /** @constant */
                        code: "BOOKING_STATE";
                        message: string;
                    } | {
                        /** @constant */
                        code: "PAYMENT_CONFIRMING";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "RATE_LIMITED";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            502: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        code: string;
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        code: string;
                        message: string;
                    };
                };
            };
        };
    };
    postBookingsByIdBalanceReconcile: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["BookingView"];
                };
            };
            /** @description Pactly API error */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "invalid_request";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "unauthorized" | "session_expired";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "BOOKING_NOT_FOUND";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "BOOKING_STATE";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "RECONCILE_RATE_LIMITED";
                        message: string;
                    } | {
                        /** @enum {string} */
                        code: "RATE_LIMITED";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    postBookingsByIdBalanceCheck: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["BookingView"];
                };
            };
            /** @description Pactly API error */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "invalid_request";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "unauthorized" | "session_expired";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "BOOKING_NOT_FOUND";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "BOOKING_STATE";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "RECONCILE_RATE_LIMITED";
                        message: string;
                    } | {
                        /** @enum {string} */
                        code: "RATE_LIMITED";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    postBookingsByIdBalanceSubmit: {
        parameters: {
            query?: never;
            header?: {
                "Idempotency-Key"?: string;
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    signedXdr: string;
                } & {
                    [key: string]: unknown;
                };
            };
        };
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SubmitBalancePaymentResult"];
                };
            };
            /** @description Pactly API error */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "invalid_request";
                        message: string;
                    } | {
                        /** @enum {string} */
                        code: "invalid_request";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "unauthorized" | "session_expired";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "BOOKING_NOT_FOUND";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "XDR_MISMATCH";
                        message: string;
                    } | {
                        /** @constant */
                        code: "BOOKING_STATE";
                        message: string;
                    } | {
                        /** @constant */
                        code: "BALANCE_ALREADY_SETTLED";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "RATE_LIMITED";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            502: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        code: string;
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        code: string;
                        message: string;
                    };
                };
            };
        };
    };
    postBookingsByIdBalanceSwap: {
        parameters: {
            query?: never;
            header: {
                "x-pactly-assertion": string;
                "Idempotency-Key"?: string;
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: {
            content: {
                "application/json": Record<string, never>;
            };
        };
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        quote: components["schemas"]["SwapQuote"];
                        unsignedXdr: string;
                    };
                };
            };
            /** @description Pactly API error */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "invalid_request";
                        message: string;
                    } | {
                        /** @constant */
                        code: "INVALID_ASSET";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "unauthorized" | "session_expired";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "ASSERTION_REQUIRED" | "ASSERTION_STALE";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "RATE_LIMITED";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    getBookingsByIdBalanceSwapConvertibleAssets: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ListConvertibleSwapAssetsResult"];
                };
            };
            /** @description Pactly API error */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "invalid_request";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "unauthorized" | "session_expired";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "RATE_LIMITED";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    postBookingsByIdBalanceSwapSubmit: {
        parameters: {
            query?: never;
            header?: {
                "Idempotency-Key"?: string;
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: {
            content: {
                "application/json": Record<string, never>;
            };
        };
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SubmitBalancePaymentResult"];
                };
            };
            /** @description Pactly API error */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "invalid_request";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "unauthorized" | "session_expired";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "RATE_LIMITED";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    postBookingsByIdBalanceMarkCash: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        ok: true;
                    };
                };
            };
            /** @description Pactly API error */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "invalid_request";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "unauthorized" | "session_expired";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "BOOKING_NOT_FOUND";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "NOTHING_TO_PAY";
                        message: string;
                    } | {
                        /** @constant */
                        code: "BOOKING_STATE";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "RATE_LIMITED";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    putBookingsByIdIntake: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    answers: {
                        [key: string]: string;
                    };
                } & {
                    [key: string]: unknown;
                };
            };
        };
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        intakeAnswers: components["schemas"]["IntakeAnswer"][];
                    };
                };
            };
            /** @description Pactly API error */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "invalid_request";
                        message: string;
                    } | {
                        /** @constant */
                        code: "INVALID_INTAKE_ANSWERS";
                        message: string;
                        details: {
                            [key: string]: string;
                        };
                    } | {
                        /** @enum {string} */
                        code: "INVALID_INTAKE_ANSWERS";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "unauthorized" | "session_expired";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "BOOKING_NOT_FOUND";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "INTAKE_LOCKED";
                        message: string;
                    } | {
                        /** @constant */
                        code: "HOLD_EXPIRED";
                        message: string;
                    } | {
                        /** @constant */
                        code: "BOOKING_STATE";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "RATE_LIMITED";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    postBookingsByIdBalanceInPersonCorrect: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    amount: string;
                } & {
                    [key: string]: unknown;
                };
            };
        };
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        inPersonBalance: components["schemas"]["InPersonBalanceView"];
                    };
                };
            };
            /** @description Pactly API error */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "invalid_request";
                        message: string;
                    } | {
                        /** @constant */
                        code: "INVALID_AMOUNT";
                        message: string;
                    } | {
                        /** @enum {string} */
                        code: "INVALID_AMOUNT";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "unauthorized" | "session_expired";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "BOOKING_NOT_FOUND";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        code: string;
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "RATE_LIMITED";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    postBookingsByIdArrived: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        ok: true;
                    };
                };
            };
            /** @description Pactly API error */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "invalid_request";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "unauthorized" | "session_expired";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "BOOKING_NOT_FOUND";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "BOOKING_STATE";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "RATE_LIMITED";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    postAdminCategories: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    name: string;
                    slug: string;
                } & {
                    [key: string]: unknown;
                };
            };
        };
        responses: {
            /** @description Successful response */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        category: {
                            id: string;
                            name: unknown;
                            slug: unknown;
                            /** @constant */
                            visible: true;
                            parentCategoryId: null;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "invalid_request";
                        message: string;
                    } | {
                        /** @enum {string} */
                        code: "invalid_request";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "unauthorized" | "session_expired";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "NOT_ADMIN";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "DUPLICATE_SLUG";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    patchAdminCategoriesByIdVisibility: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    visible: boolean;
                } & {
                    [key: string]: unknown;
                };
            };
        };
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        category?: {
                            name: string;
                            id: string;
                            slug: string;
                            parentCategoryId: null | string;
                            visible: boolean;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "invalid_request";
                        message: string;
                    } | {
                        /** @enum {string} */
                        code: "invalid_request";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "unauthorized" | "session_expired";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "CATEGORY_NOT_FOUND";
                        message: string;
                    } | {
                        /** @enum {string} */
                        code: "NOT_ADMIN";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    postProvidersByIdReport: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    reason: string;
                } & {
                    [key: string]: unknown;
                };
            };
        };
        responses: {
            /** @description Successful response */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        reportId: string;
                    };
                };
            };
            /** @description Pactly API error */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "invalid_request";
                        message: string;
                    } | {
                        /** @constant */
                        code: "INVALID_REASON";
                        message: string;
                    } | {
                        /** @enum {string} */
                        code: "INVALID_REASON";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "unauthorized" | "session_expired";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "SHOP_NOT_FOUND";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "RATE_LIMIT";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    postProvidersByIdSave: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful response */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        savedShopId: string;
                    };
                };
            };
            /** @description Pactly API error */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "invalid_request";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "unauthorized" | "session_expired";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "SHOP_NOT_FOUND";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "SHOP_NOT_APPROVED";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    deleteProvidersByIdSave: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        unsaved: boolean;
                    };
                };
            };
            /** @description Pactly API error */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "invalid_request";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "unauthorized" | "session_expired";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    getProvidersByIdSaved: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        isSaved: boolean;
                    };
                };
            };
            /** @description Pactly API error */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "invalid_request";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "unauthorized" | "session_expired";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    getMeSavedShops: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        shops: components["schemas"]["SavedShopListItem"][];
                    };
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "unauthorized" | "session_expired";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    getAdminShopReports: {
        parameters: {
            query?: {
                limit?: string;
                cursor?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        items: components["schemas"]["ShopReportListItem"][];
                        nextCursor: null | string;
                        reports: components["schemas"]["ShopReportListItem"][];
                    };
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "unauthorized" | "session_expired";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "NOT_ADMIN";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    getBookingsByIdNote: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        note: null;
                    } | {
                        note: null | string;
                    };
                };
            };
            /** @description Pactly API error */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "invalid_request";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "unauthorized" | "session_expired";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "BOOKING_NOT_FOUND";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "RATE_LIMITED";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    postBookingsByIdNote: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: {
            content: {
                "application/json": {
                    note?: string | null;
                } & {
                    [key: string]: unknown;
                };
            };
        };
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        success: true;
                    };
                };
            };
            /** @description Pactly API error */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "invalid_request";
                        message: string;
                    } | {
                        /** @enum {string} */
                        code: "invalid_request";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "unauthorized" | "session_expired";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "forbidden";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "BOOKING_NOT_FOUND";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "RATE_LIMITED";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    getBookingsByIdLateNote: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        lateNote: null | string;
                    };
                };
            };
            /** @description Pactly API error */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "invalid_request";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "unauthorized" | "session_expired";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "forbidden";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "BOOKING_NOT_FOUND";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "RATE_LIMITED";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    postBookingsByIdLateNote: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: {
            content: {
                "application/json": {
                    lateNote?: string | null;
                } & {
                    [key: string]: unknown;
                };
            };
        };
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        success: true;
                    };
                };
            };
            /** @description Pactly API error */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "invalid_request";
                        message: string;
                    } | {
                        /** @enum {string} */
                        code: "invalid_request";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "unauthorized" | "session_expired";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "forbidden";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "BOOKING_NOT_FOUND";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "RATE_LIMITED";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    getProvidersByIdWaitlist: {
        parameters: {
            query?: {
                date?: string;
            };
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        entries: components["schemas"]["WaitlistEntry"][];
                    } | {
                        entries: {
                            id: string;
                            providerProfileId: string;
                            clientWalletAddress: string;
                            date: string;
                            note: null | string;
                            status: "waiting" | "offered" | "claimed";
                            offeredSlotId: null | string;
                            offeredSlotStartsAt: null | number;
                            offerExpiresAt: null | number;
                            createdAt: number;
                            providerDisplayName: string;
                        }[];
                    };
                };
            };
            /** @description Pactly API error */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "invalid_request";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "unauthorized" | "session_expired";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "PROVIDER_NOT_FOUND";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    postProvidersByIdWaitlist: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    date: string;
                    note?: string | null;
                } & {
                    [key: string]: unknown;
                };
            };
        };
        responses: {
            /** @description Successful response */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        ok: true;
                        entry: components["schemas"]["WaitlistEntry"];
                    };
                };
            };
            /** @description Pactly API error */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "invalid_request";
                        message: string;
                    } | {
                        /** @enum {string} */
                        code: "INVALID_WAITLIST_DATE";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "unauthorized" | "session_expired";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "PROVIDER_NOT_FOUND";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "WAITLIST_ENTRY_EXISTS";
                        message: string;
                        waitlistEntryId: string;
                    } | {
                        /** @constant */
                        code: "WAITLIST_SLOTS_AVAILABLE";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    deleteProvidersByIdWaitlist: {
        parameters: {
            query?: {
                date?: string;
            };
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: {
            content: {
                "application/json": Record<string, never>;
            };
        };
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        ok: true;
                        removed: number;
                    };
                };
            };
            /** @description Pactly API error */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "invalid_request";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "unauthorized" | "session_expired";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "WAITLIST_ENTRY_NOT_FOUND";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    getMeWaitlist: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        entries: {
                            id: string;
                            providerProfileId: string;
                            clientWalletAddress: string;
                            date: string;
                            note: null | string;
                            status: "waiting" | "offered" | "claimed";
                            offeredSlotId: null | string;
                            offeredSlotStartsAt: null | number;
                            offerExpiresAt: null | number;
                            createdAt: number;
                            providerDisplayName: string;
                        }[];
                    };
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "unauthorized" | "session_expired";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    getMeProviderWaitlist: {
        parameters: {
            query?: {
                date?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        entries: components["schemas"]["WaitlistEntry"][];
                    };
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "unauthorized" | "session_expired";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "NOT_A_PROVIDER";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    deleteBookingsByIdPersonalData: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        ok: true;
                    };
                };
            };
            /** @description Pactly API error */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "invalid_request";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "unauthorized" | "session_expired";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "BOOKING_NOT_FOUND";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "ERASURE_EXEMPT";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "RATE_LIMITED";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    postMeEmailVerification: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: {
            content: {
                "application/json": Record<string, never>;
            };
        };
        responses: {
            /** @description Successful response */
            202: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        ok: true;
                        expiresAt: number;
                    };
                };
            };
            /** @description Pactly API error */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "INVALID_EMAIL";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "unauthorized" | "session_expired";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "EMAIL_RATE_LIMITED";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    getEmailVerify: {
        parameters: {
            query?: {
                token?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        ok: true;
                        email: string;
                    };
                };
            };
            /** @description Pactly API error */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "EMAIL_TOKEN_INVALID";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    postEmailVerify: {
        parameters: {
            query?: {
                token?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: {
            content: {
                "application/json": Record<string, never>;
            };
        };
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        ok: true;
                        email: string;
                    };
                };
            };
            /** @description Pactly API error */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "EMAIL_TOKEN_INVALID";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    getEmailUnsubscribe: {
        parameters: {
            query?: {
                token?: string;
                kind?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        ok: true;
                        email: string;
                        kind: string;
                    };
                };
            };
            /** @description Pactly API error */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "EMAIL_TOKEN_INVALID";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    postEmailUnsubscribe: {
        parameters: {
            query?: {
                token?: string;
                kind?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: {
            content: {
                "application/json": Record<string, never>;
            };
        };
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        ok: true;
                        email: string;
                        kind: string;
                    };
                };
            };
            /** @description Pactly API error */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "EMAIL_TOKEN_INVALID";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    postWebhooksEmail: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: {
            content: {
                "application/json": Record<string, never>;
            };
        };
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        ok: true;
                        affected: number;
                    };
                };
            };
            /** @description Pactly API error */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "INVALID_WEBHOOK";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "UNAUTHORIZED_WEBHOOK";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "WEBHOOK_NOT_CONFIGURED";
                        message: string;
                    };
                };
            };
        };
    };
    postWebhooksEmailBounce: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: {
            content: {
                "application/json": Record<string, never>;
            };
        };
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        ok: true;
                        affected: number;
                    };
                };
            };
            /** @description Pactly API error */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "INVALID_WEBHOOK";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "UNAUTHORIZED_WEBHOOK";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "WEBHOOK_NOT_CONFIGURED";
                        message: string;
                    };
                };
            };
        };
    };
    postWebhooksEmailComplaint: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: {
            content: {
                "application/json": Record<string, never>;
            };
        };
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        ok: true;
                        affected: number;
                    };
                };
            };
            /** @description Pactly API error */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "INVALID_WEBHOOK";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "UNAUTHORIZED_WEBHOOK";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "WEBHOOK_NOT_CONFIGURED";
                        message: string;
                    };
                };
            };
        };
    };
    getMeEmailNotices: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        notices: {
                            message: string;
                            walletAddress: string;
                            id: string;
                            createdAt: number;
                            kind: string;
                            acknowledgedAt: null | number;
                            email: string;
                        }[];
                    };
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "unauthorized" | "session_expired";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
    postMeEmailNoticesByIdAck: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        ok: true;
                    };
                };
            };
            /** @description Pactly API error */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "invalid_request";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "unauthorized" | "session_expired";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
            /** @description Pactly API error */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @constant */
                        code: "NOTICE_NOT_FOUND";
                        message: string;
                    };
                };
            };
            /** @description Pactly API error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {string} */
                        code: "internal_error";
                        message: string;
                        details?: {
                            [key: string]: string;
                        };
                    };
                };
            };
        };
    };
}
