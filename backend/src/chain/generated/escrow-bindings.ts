/**
 * Generated from the escrow contract wasm spec. Do not edit by hand.
 * wasm-sha256: 425798581190373f054798970251894a96dd29447a088430765bac88152cee0e
 * Regenerate with `npm run contracts:bindings`.
 */

export const WASM_SHA256 = "425798581190373f054798970251894a96dd29447a088430765bac88152cee0e";

export const CONTRACT_FUNCTIONS = [
  {
    "name": "release",
    "inputs": [
      {
        "name": "booking_id",
        "type": {
          "udt": "BookingId"
        }
      }
    ],
    "outputs": [
      {
        "result": {
          "ok": "void",
          "error": "error"
        }
      }
    ]
  },
  {
    "name": "get_admin",
    "inputs": [],
    "outputs": [
      {
        "result": {
          "ok": "address",
          "error": "error"
        }
      }
    ]
  },
  {
    "name": "initialize",
    "inputs": [
      {
        "name": "admin",
        "type": "address"
      }
    ],
    "outputs": [
      {
        "result": {
          "ok": "void",
          "error": "error"
        }
      }
    ]
  },
  {
    "name": "claim_no_show",
    "inputs": [
      {
        "name": "booking_id",
        "type": {
          "udt": "BookingId"
        }
      }
    ],
    "outputs": [
      {
        "result": {
          "ok": "void",
          "error": "error"
        }
      }
    ]
  },
  {
    "name": "create_booking",
    "inputs": [
      {
        "name": "booking_id",
        "type": {
          "udt": "BookingId"
        }
      },
      {
        "name": "professional",
        "type": "address"
      },
      {
        "name": "client",
        "type": "address"
      },
      {
        "name": "token",
        "type": "address"
      },
      {
        "name": "amount",
        "type": "i128"
      },
      {
        "name": "cancel_deadline",
        "type": "u64"
      }
    ],
    "outputs": [
      {
        "result": {
          "ok": "void",
          "error": "error"
        }
      }
    ]
  },
  {
    "name": "cancel_by_client",
    "inputs": [
      {
        "name": "booking_id",
        "type": {
          "udt": "BookingId"
        }
      }
    ],
    "outputs": [
      {
        "result": {
          "ok": "void",
          "error": "error"
        }
      }
    ]
  },
  {
    "name": "cancel_by_professional",
    "inputs": [
      {
        "name": "booking_id",
        "type": {
          "udt": "BookingId"
        }
      }
    ],
    "outputs": [
      {
        "result": {
          "ok": "void",
          "error": "error"
        }
      }
    ]
  }
] as const;

export const CONTRACT_STRUCTS = [
  {
    "name": "Booking",
    "fields": [
      {
        "name": "amount",
        "type": "i128"
      },
      {
        "name": "cancel_deadline",
        "type": "u64"
      },
      {
        "name": "client",
        "type": "address"
      },
      {
        "name": "professional",
        "type": "address"
      },
      {
        "name": "state",
        "type": {
          "udt": "BookingState"
        }
      },
      {
        "name": "token",
        "type": "address"
      }
    ]
  }
] as const;

export const CONTRACT_ENUMS = [
  {
    "name": "BookingState",
    "cases": [
      {
        "name": "Locked",
        "value": 0
      },
      {
        "name": "Released",
        "value": 1
      },
      {
        "name": "Refunded",
        "value": 2
      }
    ]
  }
] as const;

export const CONTRACT_UNIONS = [
  {
    "name": "DataKey"
  }
] as const;

export const CONTRACT_ERRORS = [
  {
    "name": "AlreadyInitialized",
    "value": 1
  },
  {
    "name": "NotInitialized",
    "value": 2
  },
  {
    "name": "BookingExists",
    "value": 3
  },
  {
    "name": "BookingNotFound",
    "value": 4
  },
  {
    "name": "InvalidAmount",
    "value": 5
  },
  {
    "name": "InvalidState",
    "value": 6
  },
  {
    "name": "InvalidDeadline",
    "value": 7
  },
  {
    "name": "InvalidParties",
    "value": 8
  },
  {
    "name": "TooEarly",
    "value": 9
  }
] as const;

export const CONTRACT_EVENTS = [
  {
    "name": "Locked",
    "topic": "locked",
    "prefixTopics": [
      "locked"
    ],
    "params": [
      {
        "name": "booking_id",
        "type": {
          "udt": "BookingId"
        },
        "location": "topic_list"
      },
      {
        "name": "amount",
        "type": "i128",
        "location": "data"
      }
    ],
    "dataFormat": "single_value"
  },
  {
    "name": "Refunded",
    "topic": "refunded",
    "prefixTopics": [
      "refunded"
    ],
    "params": [
      {
        "name": "booking_id",
        "type": {
          "udt": "BookingId"
        },
        "location": "topic_list"
      },
      {
        "name": "amount",
        "type": "i128",
        "location": "data"
      }
    ],
    "dataFormat": "single_value"
  },
  {
    "name": "Released",
    "topic": "released",
    "prefixTopics": [
      "released"
    ],
    "params": [
      {
        "name": "booking_id",
        "type": {
          "udt": "BookingId"
        },
        "location": "topic_list"
      },
      {
        "name": "amount",
        "type": "i128",
        "location": "data"
      }
    ],
    "dataFormat": "single_value"
  },
  {
    "name": "Cancelled",
    "topic": "cancelled",
    "prefixTopics": [
      "cancelled"
    ],
    "params": [
      {
        "name": "booking_id",
        "type": {
          "udt": "BookingId"
        },
        "location": "topic_list"
      },
      {
        "name": "amount",
        "type": "i128",
        "location": "data"
      }
    ],
    "dataFormat": "single_value"
  },
  {
    "name": "Forfeited",
    "topic": "forfeited",
    "prefixTopics": [
      "forfeited"
    ],
    "params": [
      {
        "name": "booking_id",
        "type": {
          "udt": "BookingId"
        },
        "location": "topic_list"
      },
      {
        "name": "amount",
        "type": "i128",
        "location": "data"
      }
    ],
    "dataFormat": "single_value"
  }
] as const;

export const CONTRACT_ERROR_NAMES = [
  "AlreadyInitialized",
  "NotInitialized",
  "BookingExists",
  "BookingNotFound",
  "InvalidAmount",
  "InvalidState",
  "InvalidDeadline",
  "InvalidParties",
  "TooEarly"
] as const;

export const CONTRACT_EVENT_TOPICS = [
  "locked",
  "refunded",
  "released",
  "cancelled",
  "forfeited"
] as const;
