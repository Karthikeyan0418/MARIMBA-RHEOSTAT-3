export const LEVELS = [
    {
        id: 1,
        name: "Level 1: First Resonance",
        description: "Learn the basics of deploying units on the grid.",
        gridCols: 8,
        gridRows: 5,
        startingEnergy: 100,
        targetScore: 50
    },
    {
        id: 2,
        name: "Level 2: Harmonic Split",
        description: "Balance your energy across two lanes.",
        gridCols: 9,
        gridRows: 5,
        startingEnergy: 120,
        targetScore: 100
    },
    {
        id: 3,
        name: "Level 3: Tempo Shift",
        description: "Adapt to faster waves and tighter resources.",
        gridCols: 10,
        gridRows: 6,
        startingEnergy: 140,
        targetScore: 150
    },
    {
        id: 4,
        name: "Level 4: Resistance",
        description: "Hold the line against fortified opposition.",
        gridCols: 10,
        gridRows: 6,
        startingEnergy: 160,
        targetScore: 220
    },
    {
        id: 5,
        name: "Level 5: Grand Finale",
        description: "Master the rheostat in the final showdown.",
        gridCols: 12,
        gridRows: 6,
        startingEnergy: 200,
        targetScore: 300
    }
];

export function getLevel(index) {
    return LEVELS[index] || LEVELS[0];
}
