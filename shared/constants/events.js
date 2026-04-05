// Matchmaking events
const MATCH_FIND = 'match:find';
const MATCH_FIND_WITH_BOT = 'match:find_with_bot';
const MATCH_CANCEL = 'match:cancel';
const MATCH_FOUND = 'match:found';
const MATCH_QUEUE_UPDATE = 'match:queue_update';

// Game lifecycle events
const GAME_START = 'game:start';
const GAME_STATE = 'game:state';
const GAME_OVER = 'game:over';
const GAME_JOIN = 'game:join';

// Turn events
const TURN_START = 'turn:start';
const TURN_END = 'turn:end';
const KARMA_UPDATE = 'karma:update';

// Card action events
const CARD_PLAY = 'card:play';
const CARD_EFFECT = 'card:effect';
const CARD_DRAW = 'card:draw';

// Player events
const PLAYER_HP_CHANGE = 'player:hp_change';
const PLAYER_ELIMINATED = 'player:eliminated';

// Chat/emote
const EMOTE_SEND = 'emote:send';

// Error
const GAME_ERROR = 'game:error';

module.exports = {
  MATCH_FIND, MATCH_FIND_WITH_BOT, MATCH_CANCEL, MATCH_FOUND, MATCH_QUEUE_UPDATE,
  GAME_START, GAME_STATE, GAME_OVER, GAME_JOIN,
  TURN_START, TURN_END, KARMA_UPDATE,
  CARD_PLAY, CARD_EFFECT, CARD_DRAW,
  PLAYER_HP_CHANGE, PLAYER_ELIMINATED,
  EMOTE_SEND, GAME_ERROR,
};
