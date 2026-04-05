import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGameStore, useAuthStore } from '../../store';
import { connectSocket } from '../../utils/socket';
import PlayerArea from './PlayerArea';
import CardHand from './CardHand';
import KarmaIndicator from './KarmaIndicator';

const GAME_STATE = 'game:state';
const CARD_PLAY = 'card:play';
const CARD_EFFECT = 'card:effect';
const TURN_START = 'turn:start';
const TURN_END = 'turn:end';
const PLAYER_ELIMINATED = 'player:eliminated';
const GAME_OVER = 'game:over';
const GAME_ERROR = 'game:error';

export default function GameBoard() {
  const {
    gameId, gameState, myHand, isMyTurn,
    currentTurnUserId, karmaTargetUserId,
    gameOver, updateGameState, addToHand, setGameOver, resetGame,
  } = useGameStore();

  const { user } = useAuthStore();
  const navigate = useNavigate();

  const [selectedCard, setSelectedCard] = useState(null);
  const [log, setLog] = useState([]);
  const [errorMsg, setErrorMsg] = useState('');
  const logRef = useRef(null);

  const myUserId = user?.id;

  useEffect(() => {
    if (!gameId) { navigate('/lobby'); return; }

    const socket = connectSocket();

    socket.on(GAME_STATE, state => {
      updateGameState(state);
    });

    socket.on(CARD_EFFECT, ({ result, gameState: newState }) => {
      if (newState) updateGameState(newState);
      if (result?.description) addLog(result.description);
    });

    socket.on(TURN_START, ({ currentTurnUserId, karmaTargetUserId, drawnCards }) => {
      useGameStore.setState({ currentTurnUserId, karmaTargetUserId, isMyTurn: currentTurnUserId === myUserId });
      if (drawnCards?.length) {
        addToHand(drawnCards);
        addLog(`${drawnCards.length}장 드로우`);
      }
      setSelectedCard(null);
    });

    socket.on(PLAYER_ELIMINATED, ({ username }) => {
      addLog(`⚠️ ${username}이(가) 탈락했습니다!`);
    });

    socket.on(GAME_OVER, result => {
      addLog(`🏆 ${result.winner.username} 승리!`);
      setGameOver(result);
    });

    socket.on(GAME_ERROR, ({ message }) => {
      setErrorMsg(message);
      setTimeout(() => setErrorMsg(''), 3000);
    });

    return () => {
      socket.off(GAME_STATE);
      socket.off(CARD_EFFECT);
      socket.off(TURN_START);
      socket.off(PLAYER_ELIMINATED);
      socket.off(GAME_OVER);
      socket.off(GAME_ERROR);
    };
  }, [gameId]);

  useEffect(() => {
    if (logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight;
  }, [log]);

  function addLog(text) {
    setLog(prev => [...prev.slice(-49), text]);
  }

  function handleSelectCard(card) {
    if (!isMyTurn) return;
    setSelectedCard(prev => prev?.id === card.id ? null : card);
  }

  function handleTargetPlayer(targetUserId) {
    if (!selectedCard || !isMyTurn) return;

    const socket = connectSocket();

    if (selectedCard.type === 'DEFENSE') {
      // 방어 카드: 대상 없이 바로 사용
      socket.emit(CARD_PLAY, { gameId, cardId: selectedCard.id, targetUserId: null });
      useGameStore.setState(state => ({
        myHand: removeOneCard(state.myHand, selectedCard.id),
      }));
    } else {
      socket.emit(CARD_PLAY, { gameId, cardId: selectedCard.id, targetUserId });
      useGameStore.setState(state => ({
        myHand: removeOneCard(state.myHand, selectedCard.id),
      }));
    }

    setSelectedCard(null);
  }

  function handlePlayDefenseOrSpecial() {
    if (!selectedCard || !isMyTurn) return;
    if (selectedCard.type === 'ATTACK') { setErrorMsg('공격 카드는 대상을 선택해야 합니다.'); return; }

    const needsTarget = ['CURSE', 'STEAL_DEFENSE'].includes(selectedCard.effectType);
    if (needsTarget) { setErrorMsg('이 카드는 대상이 필요합니다. 상대 플레이어를 클릭하세요.'); return; }

    const socket = connectSocket();
    socket.emit(CARD_PLAY, { gameId, cardId: selectedCard.id, targetUserId: null });
    useGameStore.setState(state => ({
      myHand: removeOneCard(state.myHand, selectedCard.id),
    }));
    setSelectedCard(null);
  }

  function handleEndTurn() {
    if (!isMyTurn) return;
    const socket = connectSocket();
    socket.emit(TURN_END, { gameId });
    setSelectedCard(null);
  }

  if (!gameState) {
    return <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#f5c542' }}>게임 로딩 중...</div>;
  }

  const players = gameState.players || [];
  const myPlayer = players.find(p => p.userId === myUserId);
  const otherPlayers = players.filter(p => p.userId !== myUserId);
  const karmaTarget = players.find(p => p.userId === karmaTargetUserId);

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #0a0a0f 0%, #1a0a2e 100%)', display: 'flex', flexDirection: 'column' }}>
      {/* 상단 상태 바 */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '0.7rem 1.5rem', background: 'rgba(0,0,0,0.4)', borderBottom: '1px solid rgba(255,200,100,0.1)', flexWrap: 'wrap' }}>
        <span style={{ color: '#f5c542', fontWeight: 'bold' }}>신시의 판</span>
        <span style={{ color: '#8b7355', fontSize: '0.85rem' }}>턴 {gameState.turnNumber}</span>
        <KarmaIndicator karmaTargetUsername={karmaTarget?.username} turnNumber={gameState.turnNumber} />
        {errorMsg && <span style={{ color: '#ef5350', fontSize: '0.85rem', marginLeft: 'auto' }}>⚠️ {errorMsg}</span>}
      </div>

      {/* 상대 플레이어 영역 */}
      <div style={{ padding: '1rem 1.5rem', display: 'grid', gridTemplateColumns: `repeat(${otherPlayers.length}, 1fr)`, gap: '0.8rem' }}>
        {otherPlayers.map(p => (
          <PlayerArea
            key={p.userId}
            player={p}
            isMe={false}
            isCurrentTurn={p.userId === currentTurnUserId}
            isKarmaTarget={p.userId === karmaTargetUserId}
            isSelectable={isMyTurn && selectedCard && !p.isEliminated && p.userId !== karmaTargetUserId}
            onSelect={() => handleTargetPlayer(p.userId)}
          />
        ))}
      </div>

      {/* 로그 & 내 정보 */}
      <div style={{ flex: 1, display: 'grid', gridTemplateColumns: '1fr 260px', gap: '1rem', padding: '0 1.5rem' }}>
        {/* 내 플레이어 영역 */}
        <div>
          {myPlayer && (
            <PlayerArea
              player={myPlayer}
              isMe
              isCurrentTurn={myPlayer.userId === currentTurnUserId}
              isKarmaTarget={myPlayer.userId === karmaTargetUserId}
              isSelectable={false}
            />
          )}

          {/* 카드 사용 안내 & 버튼 */}
          {isMyTurn && selectedCard && (
            <div style={{ marginTop: '0.7rem', display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              {selectedCard.type !== 'ATTACK' && (
                <button
                  onClick={handlePlayDefenseOrSpecial}
                  style={{ padding: '0.5rem 1rem', background: 'rgba(245,197,66,0.15)', border: '1px solid #f5c542', borderRadius: 6, color: '#f5c542', cursor: 'pointer', fontSize: '0.85rem' }}
                >
                  ▶ {selectedCard.nameKo} 사용
                </button>
              )}
              {selectedCard.type === 'ATTACK' && (
                <span style={{ color: '#ff9055', fontSize: '0.85rem', padding: '0.5rem 0' }}>⚔️ 공격할 상대를 클릭하세요</span>
              )}
              <button onClick={() => setSelectedCard(null)} style={{ padding: '0.5rem 0.8rem', background: 'transparent', border: '1px solid rgba(255,255,255,0.2)', borderRadius: 6, color: '#8b7355', cursor: 'pointer', fontSize: '0.85rem' }}>
                취소
              </button>
            </div>
          )}

          {isMyTurn && (
            <button
              onClick={handleEndTurn}
              style={{ marginTop: '0.7rem', padding: '0.6rem 1.4rem', background: 'linear-gradient(135deg, #1565c0, #1e88e5)', border: 'none', borderRadius: 8, color: '#fff', fontWeight: 'bold', cursor: 'pointer', fontSize: '0.9rem' }}
            >
              턴 종료
            </button>
          )}
        </div>

        {/* 전투 로그 */}
        <div ref={logRef} style={{ background: 'rgba(0,0,0,0.3)', borderRadius: 10, padding: '0.8rem', overflowY: 'auto', maxHeight: 220, fontSize: '0.78rem', color: '#8b7355', lineHeight: 1.7 }}>
          <div style={{ color: '#6b5a3e', marginBottom: '0.3rem', fontWeight: 'bold' }}>전투 로그</div>
          {log.map((l, i) => <div key={i}>{l}</div>)}
        </div>
      </div>

      {/* 내 패 */}
      <CardHand hand={myHand} selectedCardId={selectedCard?.id} onSelectCard={handleSelectCard} isMyTurn={isMyTurn} />

      {/* 게임 종료 모달 */}
      {gameOver && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.85)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100 }}>
          <div style={{ background: '#1a0a2e', border: '2px solid #f5c542', borderRadius: 16, padding: '2.5rem', textAlign: 'center', minWidth: 320 }}>
            <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>
              {gameOver.winner.userId === myUserId ? '🏆 승리!' : '💀 패배'}
            </div>
            <div style={{ color: '#f5c542', fontSize: '1.3rem', fontWeight: 'bold', marginBottom: '1.5rem' }}>
              {gameOver.winner.username} 승리!
            </div>
            <div style={{ marginBottom: '1.5rem' }}>
              {gameOver.finalStandings?.map(s => (
                <div key={s.userId} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.3rem 0', color: '#e8d5b0', fontSize: '0.9rem' }}>
                  <span>#{s.placement} {s.username}</span>
                  <span style={{ color: '#f5c542' }}>❤️ {s.hp}</span>
                </div>
              ))}
            </div>
            <button
              onClick={() => { resetGame(); navigate('/lobby'); }}
              style={{ padding: '0.8rem 2rem', background: 'linear-gradient(135deg, #c8960c, #f5c542)', border: 'none', borderRadius: 8, fontWeight: 'bold', cursor: 'pointer', fontSize: '1rem' }}
            >
              로비로 돌아가기
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function removeOneCard(hand, cardId) {
  const idx = hand.findIndex(c => c.id === cardId);
  if (idx === -1) return hand;
  return [...hand.slice(0, idx), ...hand.slice(idx + 1)];
}
