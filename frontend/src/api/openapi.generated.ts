export interface paths {
    "/openapi.json": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["getOpenapi.json"];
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
    "/providers/{id}/waitlist": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["postProvidersByIdWaitlist"];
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
    "/auth/passkey-kit/session": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["postAuthPasskeyKitSession"];
        delete?: never;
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
}
export type webhooks = Record<string, never>;
export interface components {
    schemas: {
        ProviderReviewRow: {
            id: string;
            bookingId: string;
            rating: number;
            comment: string;
            createdAt: number;
        };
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
                                "__@toStringTag@1029": "ArrayBuffer";
                            } | {
                                buffer: {
                                    byteLength: number;
                                    /** @constant */
                                    "__@toStringTag@1029": "ArrayBuffer";
                                } | {
                                    byteLength: number;
                                    /** @constant */
                                    "__@toStringTag@1029": "SharedArrayBuffer";
                                };
                                byteLength: number;
                                byteOffset: number;
                            };
                            second?: {
                                byteLength: number;
                                /** @constant */
                                "__@toStringTag@1029": "ArrayBuffer";
                            } | {
                                buffer: {
                                    byteLength: number;
                                    /** @constant */
                                    "__@toStringTag@1029": "ArrayBuffer";
                                } | {
                                    byteLength: number;
                                    /** @constant */
                                    "__@toStringTag@1029": "SharedArrayBuffer";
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
                                    "__@toStringTag@1029": "ArrayBuffer";
                                } | {
                                    buffer: {
                                        byteLength: number;
                                        /** @constant */
                                        "__@toStringTag@1029": "ArrayBuffer";
                                    } | {
                                        byteLength: number;
                                        /** @constant */
                                        "__@toStringTag@1029": "SharedArrayBuffer";
                                    };
                                    byteLength: number;
                                    byteOffset: number;
                                };
                                second?: {
                                    byteLength: number;
                                    /** @constant */
                                    "__@toStringTag@1029": "ArrayBuffer";
                                } | {
                                    buffer: {
                                        byteLength: number;
                                        /** @constant */
                                        "__@toStringTag@1029": "ArrayBuffer";
                                    } | {
                                        byteLength: number;
                                        /** @constant */
                                        "__@toStringTag@1029": "SharedArrayBuffer";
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
        PasskeySession: {
            token: string;
            walletAddress: string;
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
                                "__@toStringTag@1029": "ArrayBuffer";
                            } | {
                                buffer: {
                                    byteLength: number;
                                    /** @constant */
                                    "__@toStringTag@1029": "ArrayBuffer";
                                } | {
                                    byteLength: number;
                                    /** @constant */
                                    "__@toStringTag@1029": "SharedArrayBuffer";
                                };
                                byteLength: number;
                                byteOffset: number;
                            };
                            second?: {
                                byteLength: number;
                                /** @constant */
                                "__@toStringTag@1029": "ArrayBuffer";
                            } | {
                                buffer: {
                                    byteLength: number;
                                    /** @constant */
                                    "__@toStringTag@1029": "ArrayBuffer";
                                } | {
                                    byteLength: number;
                                    /** @constant */
                                    "__@toStringTag@1029": "SharedArrayBuffer";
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
                                    "__@toStringTag@1029": "ArrayBuffer";
                                } | {
                                    buffer: {
                                        byteLength: number;
                                        /** @constant */
                                        "__@toStringTag@1029": "ArrayBuffer";
                                    } | {
                                        byteLength: number;
                                        /** @constant */
                                        "__@toStringTag@1029": "SharedArrayBuffer";
                                    };
                                    byteLength: number;
                                    byteOffset: number;
                                };
                                second?: {
                                    byteLength: number;
                                    /** @constant */
                                    "__@toStringTag@1029": "ArrayBuffer";
                                } | {
                                    buffer: {
                                        byteLength: number;
                                        /** @constant */
                                        "__@toStringTag@1029": "ArrayBuffer";
                                    } | {
                                        byteLength: number;
                                        /** @constant */
                                        "__@toStringTag@1029": "SharedArrayBuffer";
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
        PasskeyKitSession: {
            token: string;
            walletAddress: string;
            contractId: string;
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
                                "__@toStringTag@1029": "ArrayBuffer";
                            } | {
                                buffer: {
                                    byteLength: number;
                                    /** @constant */
                                    "__@toStringTag@1029": "ArrayBuffer";
                                } | {
                                    byteLength: number;
                                    /** @constant */
                                    "__@toStringTag@1029": "SharedArrayBuffer";
                                };
                                byteLength: number;
                                byteOffset: number;
                            };
                            second?: {
                                byteLength: number;
                                /** @constant */
                                "__@toStringTag@1029": "ArrayBuffer";
                            } | {
                                buffer: {
                                    byteLength: number;
                                    /** @constant */
                                    "__@toStringTag@1029": "ArrayBuffer";
                                } | {
                                    byteLength: number;
                                    /** @constant */
                                    "__@toStringTag@1029": "SharedArrayBuffer";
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
                                    "__@toStringTag@1029": "ArrayBuffer";
                                } | {
                                    buffer: {
                                        byteLength: number;
                                        /** @constant */
                                        "__@toStringTag@1029": "ArrayBuffer";
                                    } | {
                                        byteLength: number;
                                        /** @constant */
                                        "__@toStringTag@1029": "SharedArrayBuffer";
                                    };
                                    byteLength: number;
                                    byteOffset: number;
                                };
                                second?: {
                                    byteLength: number;
                                    /** @constant */
                                    "__@toStringTag@1029": "ArrayBuffer";
                                } | {
                                    buffer: {
                                        byteLength: number;
                                        /** @constant */
                                        "__@toStringTag@1029": "ArrayBuffer";
                                    } | {
                                        byteLength: number;
                                        /** @constant */
                                        "__@toStringTag@1029": "SharedArrayBuffer";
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
        TryRate: {
            rate: string;
            currency: string;
            decimals: number;
            quotedAt: number;
        };
        CategoryWithProviderCount: {
            id: string;
            name: string;
            slug: string;
            providerCount: number;
        };
        ProviderCardView: {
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
        };
        PublicDayHours: {
            weekday: string;
            hours: string;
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
            reviews: components["schemas"]["ProviderReviewRow"][];
        };
        ProviderBreak: {
            weekday: number;
            startMinute: number;
            endMinute: number;
        };
        IndicativePrice: {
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
            bookingId: string;
            holdExpiresAt: number;
            deposit: components["schemas"]["Money"];
            balance: components["schemas"]["Money"];
            price: components["schemas"]["Money"];
            cancelDeadline: number;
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
        BookingView: {
            id: string;
            escrowState: null | "locked" | "disputed" | "released" | "refunded";
            lifecycle: {
                contractId?: string;
                action?: string;
                outcome?: "refund-client" | "pay-provider";
            };
            pendingAction: null | "release" | "dispute" | "resolve" | "complete" | "approve";
            holdExpiresAt: null | number;
            holdReleasedReason: null | "shop-closed-date";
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
            serverTime: number;
            lastReconciledAt: null | number;
            provider: components["schemas"]["BookingProviderSummary"];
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
        OpenLocalDepositResult: {
            /** @constant */
            needsTrustline: true;
            unsignedXdr: string;
        } | {
            /** @constant */
            needsTrustline?: false;
            status: components["schemas"]["LocalDepositUiStatus"];
            statusLabel: string;
            bankDetails: components["schemas"]["BankDetails"];
            moreInfoUrl?: string;
            expiresAt?: number;
            holdExpiresAt: null | number;
            sandbox: boolean;
            stale?: boolean;
            reason?: string;
        };
        LocalDepositUiStatus: "waiting" | "failed" | "paying" | "received" | "needs_trustline";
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
            bankDetails: components["schemas"]["BankDetails"];
            moreInfoUrl?: string;
            expiresAt?: number;
            holdExpiresAt: null | number;
            sandbox: boolean;
            stale?: boolean;
            reason?: string;
        };
        ClientBookingListItem: {
            provider: components["schemas"]["BookingProviderSummary"];
            id: string;
            slotStartsAt: null | number;
            disputeDeadline: null | number;
            deposit: components["schemas"]["Money"];
            balance: components["schemas"]["Money"];
            price: components["schemas"]["Money"];
            escrowState: null | "locked" | "disputed" | "released" | "refunded";
            lifecycle: {
                contractId?: string;
                action?: string;
                outcome?: "refund-client" | "pay-provider";
            };
            pendingAction: null | "release" | "dispute" | "resolve" | "complete" | "approve";
            balanceState: "unpaid" | "paid_platform" | "paid_cash";
            balancePaymentTxHash: null | string;
            anchorTransactionId: null | string;
            cancelDeadline: number;
            serverTime: number;
            contractId: null | string;
            holdExpiresAt: null | number;
            holdReleasedReason: null | "shop-closed-date";
            isExpiredHold: boolean;
            arrivedAt: null | number;
            declinedAt: null | number;
            noFurtherReminder?: boolean;
            clientReminderSilenced?: boolean;
            receivingAddress: null | string;
        };
        ProviderBookingListItem: {
            clientWalletAddress: string;
            clientEmail: null | string;
            intakeAnswers: components["schemas"]["IntakeAnswer"][];
            inPersonBalance: null | components["schemas"]["InPersonBalanceView"];
            id: string;
            slotStartsAt: null | number;
            disputeDeadline: null | number;
            deposit: components["schemas"]["Money"];
            balance: components["schemas"]["Money"];
            price: components["schemas"]["Money"];
            escrowState: null | "locked" | "disputed" | "released" | "refunded";
            lifecycle: {
                contractId?: string;
                action?: string;
                outcome?: "refund-client" | "pay-provider";
            };
            pendingAction: null | "release" | "dispute" | "resolve" | "complete" | "approve";
            balanceState: "unpaid" | "paid_platform" | "paid_cash";
            balancePaymentTxHash: null | string;
            anchorTransactionId: null | string;
            cancelDeadline: number;
            serverTime: number;
            contractId: null | string;
            holdExpiresAt: null | number;
            holdReleasedReason: null | "shop-closed-date";
            isExpiredHold: boolean;
            arrivedAt: null | number;
            declinedAt: null | number;
            noFurtherReminder?: boolean;
            clientReminderSilenced?: boolean;
            receivingAddress: null | string;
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
            asset: string;
            hasTrustline: boolean;
            limits?: components["schemas"]["CashOutLimitsView"];
        };
        CashOutLimitsView: {
            min?: string;
            max?: string;
            currency?: string;
        };
        CashOutView: {
            id: string;
            status: "awaiting_signature" | "waiting" | "sent" | "paid_out" | "failed";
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
        };
        CashOutStatusLabel: "Waiting for your signature" | "Waiting for your transfer" | "Sent" | "Paid out" | "Not sent";
        StartCashOutResult: {
            cashOutId: string;
            unsignedXdr: string;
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
            suggestedOutcome?: "refund-client" | "pay-provider";
            note?: string;
            evidenceHash?: string;
            unsignedXdr: string;
            txHash: string;
        };
        ResolveBookingDisputeResult: {
            outcome: "refund-client" | "pay-provider";
            unsignedXdr: string;
            txHash: string;
        };
        AdminDisputeListItem: {
            bookingId: string;
            contractId: string;
            openedByWallet: string;
            openedByRole?: "client" | "provider";
            reason: "client-cancel" | "provider-cancel" | "client-no-show" | "provider-no-show" | "disagreement" | "unknown";
            suggestedOutcome?: "refund-client" | "pay-provider";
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
        BuildBalancePaymentResult: {
            unsignedXdr: string;
        };
        SubmitBalancePaymentResult: {
            txHash: string;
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
    };
    responses: never;
    parameters: never;
    requestBodies: never;
    headers: never;
    pathItems: never;
}
export type $defs = Record<string, never>;
export interface operations {
    "getOpenapi.json": {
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
                    "application/json": string;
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
                        review: components["schemas"]["ProviderReviewRow"];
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
                        code: "BOOKING_STATE";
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
                        code: string;
                        message: string;
                        details: {
                            [key: string]: string;
                        };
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
                        code: string;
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
                        walletAddress: string;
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
                    "application/json": components["schemas"]["PasskeySession"];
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
                    "application/json": components["schemas"]["PasskeySession"] | {
                        /** @constant */
                        overLimit: true;
                        waitMs: number;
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
        requestBody: {
            content: {
                "application/json": {
                    xdr: string;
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
        };
    };
    postAuthPasskeyKitSession: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    contractId: string;
                    credential?: {
                        id: string;
                        publicKey: string;
                        transports?: string[];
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
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["PasskeyKitSession"];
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
                    "application/json": components["schemas"]["TryRate"];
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
                        status: "locked" | "released" | "cancelled";
                        shop: {
                            displayName: string;
                            title: string;
                            location: string;
                        };
                        slotStartsAt: null | number;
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
                        suggestions?: components["schemas"]["EmptySearchSuggestions"];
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
                    "application/json": components["schemas"]["IndicativePrice"];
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
    postBookingsByIdReschedule: {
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
            header?: never;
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
    postBookingsByIdFund: {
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
                        /** @constant */
                        code: "ESCROW_UNAVAILABLE";
                        message: string;
                    } | {
                        /** @constant */
                        code: "DEPOSIT_STATUS_UNAVAILABLE";
                        message: string;
                    } | {
                        code: string;
                        message: string;
                    };
                };
            };
        };
    };
    postBookingsByIdSubmit: {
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
                    "application/json": components["schemas"]["OpenLocalDepositResult"];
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
                    "application/json": components["schemas"]["OpenLocalDepositResult"];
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
                    "application/json": components["schemas"]["OpenLocalDepositResult"];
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
    getMeBookings: {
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
                        events: {
                            id: string;
                            bookingId: string;
                            createdAt: number;
                            walletAddress: string;
                            type: "lock" | "release" | "dispute" | "resolve";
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
    getMeProviderBookings: {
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
            header?: never;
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
    postMeProviderCashOutByIdSubmit: {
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
    postBookingsByIdRelease: {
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
    postBookingsByIdDispute: {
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
    postAdminBookingsByIdResolve: {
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
    getAdminDisputes: {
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
                        disputes: components["schemas"]["AdminDisputeListItem"][];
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
                        audit: {
                            id: string;
                            reason: null | string;
                            decidedAt: number;
                            adminWallet: string;
                            action: "approve-application" | "reject-application" | "resolve-dispute";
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
    postBookingsByIdBalanceSubmit: {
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
                            id: string;
                            name: string;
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
}
