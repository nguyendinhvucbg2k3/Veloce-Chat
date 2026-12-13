import React from "react";
import { PlatformKind } from "../types";

interface Props {
  platform: PlatformKind;
  size?: number;
}

export const PlatformIcon: React.FC<Props> = ({ platform, size = 24 }) => {
  switch (platform) {
    case "messenger":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <defs>
            <linearGradient id="msgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#00C6FF" />
              <stop offset="50%" stopColor="#0077E6" />
              <stop offset="100%" stopColor="#A033FF" />
            </linearGradient>
          </defs>
          <path
            d="M12 2C6.36 2 2 6.13 2 11.7c0 2.91 1.19 5.44 3.14 7.17.16.14.26.35.27.57l.05 1.78c.02.57.61.94 1.13.71l1.98-.87c.17-.08.36-.09.54-.04.9.25 1.87.38 2.89.38 5.64 0 10-4.13 10-9.7C22 6.13 17.64 2 12 2Z"
            fill="url(#msgGrad)"
          />
          <path
            d="M6.5 14.5 9.4 9.9a1.5 1.5 0 0 1 2.16-.4l2.32 1.74a.6.6 0 0 0 .72 0l3.14-2.38c.42-.32.97.18.68.62l-2.9 4.6a1.5 1.5 0 0 1-2.16.4l-2.32-1.74a.6.6 0 0 0-.72 0l-3.14 2.38c-.42.32-.97-.18-.68-.62Z"
            fill="#FFFFFF"
          />
        </svg>
      );

    case "meta_business":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <rect x="2" y="2" width="20" height="20" rx="6" fill="#0077E6" />
          <path
            d="M6.2 15.2c0-2.6 1.5-6.2 3.4-6.2 1.1 0 1.8.9 2.4 2.1.6-1.2 1.3-2.1 2.4-2.1 1.9 0 3.4 3.6 3.4 6.2 0 1.2-.7 1.8-1.6 1.8-1.1 0-1.9-1.1-2.8-2.7l-1.4-2.5-1.4 2.5c-.9 1.6-1.7 2.7-2.8 2.7-.9 0-1.6-.6-1.6-1.8Z"
            stroke="#FFFFFF"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    case "instagram":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <defs>
            <linearGradient id="igGrad" x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#FD5949" />
              <stop offset="45%" stopColor="#D6249F" />
              <stop offset="100%" stopColor="#285AEB" />
            </linearGradient>
          </defs>
          <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" fill="url(#igGrad)" />
          <circle cx="12" cy="12" r="4.1" stroke="#FFFFFF" strokeWidth="1.9" />
          <circle cx="17.2" cy="6.8" r="1.2" fill="#FFFFFF" />
        </svg>
      );

    case "zalo":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <rect x="2" y="2" width="20" height="20" rx="6" fill="#0068FF" />
          <text
            x="12"
            y="15.3"
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize="8.8"
            fontWeight="800"
            fontFamily="Chakra Petch, sans-serif"
          >
            Zalo
          </text>
        </svg>
      );

    case "zalo_oa":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <rect x="2" y="2" width="20" height="20" rx="6" fill="#0052CC" />
          <rect x="3.5" y="3.5" width="17" height="17" rx="4.5" stroke="#1E96FC" strokeWidth="1.2" />
          <text
            x="12"
            y="15.2"
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize="8.8"
            fontWeight="800"
            fontFamily="Chakra Petch, sans-serif"
          >
            OA
          </text>
        </svg>
      );

    case "telegram":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <circle cx="12" cy="12" r="10" fill="#26A5E4" />
          <path
            d="M17.3 7.5 15.3 17c-.15.66-.55.82-1.12.51l-3.09-2.28-1.49 1.44c-.16.16-.3.3-.62.3l.22-3.15 5.73-5.18c.25-.22-.05-.34-.38-.12L7.47 12.98 4.42 12.03c-.66-.21-.67-.66.14-.98l11.9-4.59c.55-.2 1.03.13.84 1.04Z"
            fill="#FFFFFF"
          />
        </svg>
      );
  }
};
