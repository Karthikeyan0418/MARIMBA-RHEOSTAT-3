export const LEVELS = [
    {
        id: 1,
        name: "Level 1: FIRST RHYTHM",
        description: "Click & drag R1 or R2 (or use Arrow keys) to adjust conveyor speed and deliver 5 orbs!",
        gridCols: 8,
        gridRows: 5,
        startingEnergy: 100,
        targetScore: 50,
        conveyorPaths: [
            {
                color: "#22d3ee",
                speed: 95,
                points: [
                    { x: 110, y: 280 },
                    { x: 420, y: 280 },
                    { x: 420, y: 200 },
                    { x: 820, y: 200 }
                ]
            }
        ],
        rheostatNodes: [
            { x: 260, y: 280, label: "R1", accent: "#22d3ee", pathIndex: 0 },
            { x: 620, y: 200, label: "R2", accent: "#fbbf24", pathIndex: 0 }
        ],
        destinations: [
            { x: 840, y: 200, radius: 28, label: "GOAL" }
        ],
        obstacles: []
    },
    {
        id: 2,
        name: "Level 2: DUAL CURRENTS",
        description: "Balance two lanes as Flood & Ebb tides reverse conveyor directions!",
        gridCols: 9,
        gridRows: 5,
        startingEnergy: 120,
        targetScore: 100,
        hasTides: true,
        tideInterval: 6,
        conveyorPaths: [
            {
                color: "#22d3ee",
                speed: 105,
                points: [
                    { x: 100, y: 180 },
                    { x: 460, y: 180 },
                    { x: 830, y: 180 }
                ]
            },
            {
                color: "#e879f9",
                speed: 90,
                points: [
                    { x: 100, y: 360 },
                    { x: 460, y: 360 },
                    { x: 830, y: 360 }
                ]
            }
        ],
        rheostatNodes: [
            { x: 250, y: 180, label: "R1", accent: "#22d3ee", pathIndex: 0 },
            { x: 640, y: 180, label: "R2", accent: "#fbbf24", pathIndex: 0 },
            { x: 250, y: 360, label: "R3", accent: "#e879f9", pathIndex: 1 },
            { x: 640, y: 360, label: "R4", accent: "#34d399", pathIndex: 1 }
        ],
        destinations: [
            { x: 845, y: 180, radius: 26, label: "GOAL A" },
            { x: 845, y: 360, radius: 26, label: "GOAL B" }
        ],
        obstacles: [
            { x: 430, y: 245, width: 90, height: 50, label: "DAMPER" }
        ]
    },
    {
        id: 3,
        name: "Level 3: ECHO DAMPENERS",
        description: "Time your conveyor speeds to slip past pulsing acoustic dampeners!",
        gridCols: 10,
        gridRows: 6,
        startingEnergy: 140,
        targetScore: 150,
        conveyorPaths: [
            {
                color: "#fbbf24",
                speed: 115,
                points: [
                    { x: 100, y: 160 },
                    { x: 340, y: 160 },
                    { x: 340, y: 380 },
                    { x: 620, y: 380 },
                    { x: 620, y: 220 },
                    { x: 840, y: 220 }
                ]
            },
            {
                color: "#22d3ee",
                speed: 105,
                points: [
                    { x: 100, y: 380 },
                    { x: 340, y: 380 }
                ]
            }
        ],
        rheostatNodes: [
            { x: 220, y: 160, label: "R1", accent: "#fbbf24", pathIndex: 0 },
            { x: 340, y: 270, label: "R2", accent: "#22d3ee", pathIndex: 0 },
            { x: 620, y: 300, label: "R3", accent: "#e879f9", pathIndex: 0 },
            { x: 220, y: 380, label: "R4", accent: "#34d399", pathIndex: 1 }
        ],
        destinations: [
            { x: 850, y: 220, radius: 28, label: "GOAL" }
        ],
        obstacles: [
            {
                x: 310,
                y: 230,
                width: 60,
                height: 44,
                label: "ECHO 1",
                cycleDuration: 5,
                activeDuration: 1.8,
                warningDuration: 1.2,
                phaseOffset: 0
            },
            {
                x: 590,
                y: 250,
                width: 60,
                height: 44,
                label: "ECHO 2",
                cycleDuration: 5,
                activeDuration: 1.8,
                warningDuration: 1.2,
                phaseOffset: 2.5
            }
        ]
    },
    {
        id: 4,
        name: "Level 4: TIDAL REVERSAL",
        description: "Navigate frequent Flood & Ebb tides past static and timed dampeners!",
        gridCols: 10,
        gridRows: 6,
        startingEnergy: 160,
        targetScore: 220,
        hasTides: true,
        tideInterval: 4,
        conveyorPaths: [
            {
                color: "#22d3ee",
                speed: 125,
                points: [
                    { x: 100, y: 150 },
                    { x: 520, y: 150 },
                    { x: 520, y: 280 },
                    { x: 840, y: 280 }
                ]
            },
            {
                color: "#fbbf24",
                speed: 110,
                points: [
                    { x: 100, y: 280 },
                    { x: 840, y: 280 }
                ]
            },
            {
                color: "#e879f9",
                speed: 115,
                points: [
                    { x: 100, y: 410 },
                    { x: 360, y: 410 },
                    { x: 360, y: 280 },
                    { x: 840, y: 280 }
                ]
            }
        ],
        rheostatNodes: [
            { x: 300, y: 150, label: "R1", accent: "#22d3ee", pathIndex: 0 },
            { x: 230, y: 280, label: "R2", accent: "#fbbf24", pathIndex: 1 },
            { x: 230, y: 410, label: "R3", accent: "#e879f9", pathIndex: 2 },
            { x: 680, y: 280, label: "R4", accent: "#34d399", pathIndex: 1 }
        ],
        destinations: [
            { x: 850, y: 280, radius: 30, label: "GOAL" }
        ],
        obstacles: [
            { x: 190, y: 195, width: 70, height: 48, label: "DAMPER" },
            { x: 580, y: 165, width: 70, height: 48, label: "DAMPER" },
            {
                x: 490,
                y: 205,
                width: 60,
                height: 44,
                label: "ECHO 1",
                cycleDuration: 4.5,
                activeDuration: 1.6,
                warningDuration: 1.1,
                phaseOffset: 0
            },
            {
                x: 330,
                y: 325,
                width: 60,
                height: 44,
                label: "ECHO 2",
                cycleDuration: 4.5,
                activeDuration: 1.6,
                warningDuration: 1.1,
                phaseOffset: 2.2
            }
        ]
    },
    {
        id: 5,
        name: "Level 5: GRAND AMPHITHEATER",
        description: "Master all three conveyor networks, rapid tides, and active dampeners!",
        gridCols: 12,
        gridRows: 6,
        startingEnergy: 200,
        targetScore: 300,
        hasTides: true,
        tideInterval: 3.5,
        conveyorPaths: [
            {
                color: "#22d3ee",
                speed: 135,
                points: [
                    { x: 95, y: 145 },
                    { x: 460, y: 145 },
                    { x: 460, y: 210 },
                    { x: 840, y: 210 }
                ]
            },
            {
                color: "#fbbf24",
                speed: 140,
                points: [
                    { x: 95, y: 280 },
                    { x: 840, y: 280 }
                ]
            },
            {
                color: "#e879f9",
                speed: 130,
                points: [
                    { x: 95, y: 415 },
                    { x: 460, y: 415 },
                    { x: 460, y: 350 },
                    { x: 840, y: 350 }
                ]
            }
        ],
        rheostatNodes: [
            { x: 260, y: 145, label: "R1", accent: "#22d3ee", pathIndex: 0 },
            { x: 460, y: 280, label: "R2", accent: "#fbbf24", pathIndex: 1 },
            { x: 260, y: 415, label: "R3", accent: "#e879f9", pathIndex: 2 },
            { x: 690, y: 280, label: "R4", accent: "#34d399", pathIndex: 1 }
        ],
        destinations: [
            { x: 850, y: 210, radius: 22, label: "G1" },
            { x: 850, y: 280, radius: 22, label: "G2" },
            { x: 850, y: 350, radius: 22, label: "G3" }
        ],
        obstacles: [
            { x: 240, y: 205, width: 70, height: 42, label: "DAMPER" },
            { x: 240, y: 320, width: 70, height: 42, label: "DAMPER" },
            {
                x: 430,
                y: 165,
                width: 60,
                height: 36,
                label: "ECHO 1",
                cycleDuration: 4,
                activeDuration: 1.5,
                warningDuration: 1,
                phaseOffset: 0
            },
            {
                x: 430,
                y: 360,
                width: 60,
                height: 36,
                label: "ECHO 2",
                cycleDuration: 4,
                activeDuration: 1.5,
                warningDuration: 1,
                phaseOffset: 2
            }
        ]
    }
];

export function getLevel(index) {
    return LEVELS[index] || LEVELS[0];
}
