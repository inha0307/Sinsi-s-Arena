import { create } from 'zustand';

export const useAuthStore = create(set => ({
  user: null,
  token: localStorage.getItem('token'),

  setAuth: (user, token) => {
    localStorage.setItem('token', token);
    set({ user, token });
  },

  logout: () => {
    localStorage.removeItem('token');
    set({ user: null, token: null });
  },

  updateCoins: coins => set(state => ({ user: state.user ? { ...state.user, coins } : null })),
}));

export const useGameStore = create(set => ({
  gameId: null,
  gameState: null,    // public game state
  myHand: [],         // private hand
  currentTurnUserId: null,
  karmaTargetUserId: null,
  isMyTurn: false,
  gameOver: null,
  matchStatus: 'idle', // idle | searching | found | in_game

  setMatchStatus: status => set({ matchStatus: status }),

  setGameStarted: (gameId, privateState) => {
    const token = localStorage.getItem('token');
    // Decode userId from token
    let myUserId = null;
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      myUserId = payload.sub;
    } catch {}

    set({
      gameId,
      gameState: privateState,
      myHand: privateState.myHand || [],
      currentTurnUserId: privateState.currentTurnUserId,
      karmaTargetUserId: privateState.karmaTargetUserId,
      isMyTurn: privateState.currentTurnUserId === myUserId,
      matchStatus: 'in_game',
      gameOver: null,
    });
  },

  updateGameState: (publicState) => {
    let myUserId = null;
    try {
      const token = localStorage.getItem('token');
      const payload = JSON.parse(atob(token.split('.')[1]));
      myUserId = payload.sub;
    } catch {}

    set(state => ({
      gameState: publicState,
      currentTurnUserId: publicState.currentTurnUserId,
      karmaTargetUserId: publicState.karmaTargetUserId,
      isMyTurn: publicState.currentTurnUserId === myUserId,
    }));
  },

  addToHand: cards => set(state => ({ myHand: [...state.myHand, ...cards] })),

  removeFromHand: cardId => set(state => ({
    myHand: state.myHand.filter((c, idx) =>
      state.myHand.findIndex(x => x.id === cardId) !== idx
    ),
  })),

  setGameOver: result => set({ gameOver: result, matchStatus: 'idle' }),

  resetGame: () => set({
    gameId: null,
    gameState: null,
    myHand: [],
    currentTurnUserId: null,
    karmaTargetUserId: null,
    isMyTurn: false,
    gameOver: null,
    matchStatus: 'idle',
  }),
}));
