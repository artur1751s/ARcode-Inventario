export default function Icon({ name, size = 24 }) {
    const iconPaths = {
        menu: (
            <>
                <path d="M4 6h16M4 12h16M4 18h16" />
            </>
        ),

        home: (
            <>
                <path d="M5 12l-2 0l9 -9l9 9l-2 0" />
                <path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2 -2v-7" />
                <path d="M9 21v-6a2 2 0 0 1 2 -2h2a2 2 0 0 1 2 2v6" />
            </>
        ),

        package: (
            <>
                <path d="M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3z" />
                <path d="M12 12v9M4 7.5l8 4.5l8-4.5M16 5.25l-8 4.5" />
            </>
        ),

        warehouse: (
            <>
                <path d="M3 21V9l9-5l9 5v12" />
                <path d="M7 21v-8h10v8" />
                <path d="M7 17h10" />
            </>
        ),

        truck: (
            <>
                <circle cx="7" cy="17" r="2" />
                <circle cx="17" cy="17" r="2" />
                <path d="M5 17H3V6a1 1 0 0 1 1-1h9v12m-4 0h6m4 0h2v-6h-8m0-5h5l3 5" />
            </>
        ),

        users: (
            <>
                <circle cx="9" cy="7" r="4" />
                <path d="M3 21v-2a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v2M16 3.13a4 4 0 0 1 0 7.75M21 21v-2a4 4 0 0 0-3-3.85" />
            </>
        ),

        group: (
            <>
                <circle cx="12" cy="13" r="2" />
                <path d="M8 21v-1a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v1M17 5a2 2 0 1 0 4 0a2 2 0 0 0-4 0M17 10h2a2 2 0 0 1 2 2v1M5 5a2 2 0 1 0 4 0a2 2 0 0 0-4 0M3 13v-1a2 2 0 0 1 2-2h2" />
            </>
        ),

        logout: (
            <>
                <path d="M14 8V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h7a2 2 0 0 0 2-2v-2M9 12h12l-3-3m0 6l3-3" />
            </>
        ),

        search: (
            <>
                <circle cx="10" cy="10" r="7" />
                <path d="m21 21-6-6" />
            </>
        ),

        plus: (
            <>
                <path d="M12 5v14M5 12h14" />
            </>
        ),

        close: (
            <>
                <path d="m18 6-12 12M6 6l12 12" />
            </>
        ),
        
        user: (
            <>
                <circle cx="12" cy="7" r="4" />
                <path d="M6 21v-2a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v2" />
            </>
        ),

        chevronLeft: <path d="M15 6l-6 6l6 6" />,
        chevronRight: <path d="M9 6l6 6l-6 6" />,
        chevronsLeft: (
            <>
                <path d="M11 7l-5 5l5 5" />
                <path d="M17 7l-5 5l5 5" />
            </>
        ),
        chevronsRight: (
            <>
                <path d="M7 7l5 5l-5 5" />
                <path d="M13 7l5 5l-5 5" />
            </>
        ),
    };
    return (
        <svg
            xmlns="http://www.w3.org/2000/svg"
            width={size}
            height={size}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
        >
            <path stroke="none" d="M0 0h24v24H0z" fill="none" />
            {iconPaths[name]}
        </svg>
    );
}