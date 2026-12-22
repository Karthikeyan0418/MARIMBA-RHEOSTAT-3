export const GAME_STATES = {
    MENU: "MENU",
    LEVEL_SELECT: "LEVEL_SELECT",
    HOW_TO_PLAY: "HOW_TO_PLAY",
    SETTINGS: "SETTINGS",
    CREDITS: "CREDITS",
    PLAYING: "PLAYING",
    PAUSED: "PAUSED",
    GAME_OVER: "GAME_OVER",
    VICTORY: "VICTORY"
};

export function createStateManager() {
    let currentState = GAME_STATES.MENU;
    let currentLevelIndex = 0;

    return {
        getState() {
            return currentState;
        },
        setState(newState) {
            if (Object.values(GAME_STATES).includes(newState)) {
                currentState = newState;
            }
        },
        getLevelIndex() {
            return currentLevelIndex;
        },
        setLevelIndex(index) {
            currentLevelIndex = index;
        }
    };
}
