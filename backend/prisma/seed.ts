import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const cards = [
  // ==========================================
  // ⚔️ 공격 카드 (A01 ~ A50)
  // ==========================================
  { card_id: 'A01', name: '돌팔매', type: '공격', attribute: '무속', power: 10, effect_desc: '효과 없음.' },
  { card_id: 'A02', name: '나무 몽둥이', type: '공격', attribute: '도구', power: 12, effect_desc: '효과 없음.' },
  { card_id: 'A03', name: '낡은 낫', type: '공격', attribute: '도구', power: 15, effect_desc: '효과 없음.' },
  { card_id: 'A04', name: '투석전의 돌', type: '공격', attribute: '무속', power: 10, effect_desc: "이번 턴에 쓴 두 번째 '투석전의 돌'은 공격력 20으로 적용됨." },
  { card_id: 'A05', name: '녹슨 칼', type: '공격', attribute: '도구', power: 18, effect_desc: '효과 없음.' },
  { card_id: 'A06', name: '대나무 창', type: '공격', attribute: '도구', power: 20, effect_desc: '효과 없음.' },
  { card_id: 'A07', name: '사냥꾼의 화살', type: '공격', attribute: '도구', power: 22, effect_desc: '효과 없음.' },
  { card_id: 'A08', name: '몽둥이 찜질', type: '공격', attribute: '무속', power: 15, effect_desc: '대상의 장착된 방어 카드의 방어력을 즉시 5 깎음.' },
  { card_id: 'A09', name: '묵직한 바위', type: '공격', attribute: '무속', power: 25, effect_desc: '사용 후 내 패 1장을 무작위로 버림.' },
  { card_id: 'A10', name: '각궁의 시위', type: '공격', attribute: '도구', power: 28, effect_desc: '대상이 방어 카드가 없을 시 내 생명력 5 감소.' },
  { card_id: 'A11', name: '호랑이 발톱', type: '공격', attribute: '환수', power: 25, effect_desc: "대상에게 '출혈(3턴간 매 턴 시작 시 5피해)' 부여." },
  { card_id: 'A12', name: '불화살 세례', type: '공격', attribute: '도구', power: 15, effect_desc: '(광역) 모든 적에게 데미지 15. 사용 후 내 패 1장 버림.' },
  { card_id: 'A13', name: '저승사자의 낫', type: '공격', attribute: '요괴', power: 30, effect_desc: '대상의 다음 턴 시작 드로우를 1장 줄임. (최소 1장은 뽑음)' },
  { card_id: 'A14', name: '벼락 도끼', type: '공격', attribute: '환수', power: 40, effect_desc: '대상의 패 1장을 무작위로 파괴함. 사용 후 내 생명력 5 감소.' },
  { card_id: 'A15', name: '바리공주의 방울', type: '공격', attribute: '무속', power: 15, effect_desc: "[특수] 현재 턴의 '업보' 대상을 무시하고 타겟팅 가능." },
  { card_id: 'A16', name: '여우의 손톱', type: '공격', attribute: '요괴', power: 18, effect_desc: '적의 패 1장을 확인하고, 원한다면 내 패 1장과 교환함.' },
  { card_id: 'A17', name: '도깨비 불씨', type: '공격', attribute: '요괴', power: 10, effect_desc: "대상에게 '화상(매 턴 3피해, 누적 가능)' 상태 부여." },
  { card_id: 'A18', name: '어둠 속의 습격', type: '공격', attribute: '요괴', power: 24, effect_desc: "'업보' 대상에게 사용 시 데미지 1.5배 (36). (업보 변경 특수카드와 연계용)" },
  { card_id: 'A19', name: '망량의 독기', type: '공격', attribute: '요괴', power: 15, effect_desc: "대상에게 '중독(카드를 낼 때마다 생명력 2 감소)' 부여." },
  { card_id: 'A20', name: '그림자 묶기', type: '공격', attribute: '요괴', power: 20, effect_desc: "대상은 다음 턴에 '방어' 카드를 낼 수 없음." },
  { card_id: 'A21', name: '환각의 향기', type: '공격', attribute: '요괴', power: 10, effect_desc: '대상은 다음 턴 첫 공격 카드의 타겟이 무작위 적(자신 제외)으로 강제 변경됨.' },
  { card_id: 'A22', name: '원귀의 통곡', type: '공격', attribute: '요괴', power: 15, effect_desc: '(광역) 적들이 가진 패 1장당 데미지 +2 추가.' },
  { card_id: 'A23', name: '썩은 동아줄', type: '공격', attribute: '요괴', power: 15, effect_desc: "대상이 '환수' 관련 카드를 장착 중일 경우 강제 파괴." },
  { card_id: 'A24', name: '무덤의 냉기', type: '공격', attribute: '요괴', power: 22, effect_desc: '대상은 다음 턴에 카드를 1장만 뽑음.' },
  { card_id: 'A25', name: '산받이의 저주', type: '공격', attribute: '요괴', power: 35, effect_desc: '사용 시 내 생명력 10 감소. 이번 게임에서 죽은 플레이어 수당 데미지 10 증가.' },
  { card_id: 'A26', name: '그미테의 손길', type: '공격', attribute: '요괴', power: 20, effect_desc: "대상이 장착 중인 '도구' 방어 카드를 파괴함." },
  { card_id: 'A27', name: '두억시니의 방망이', type: '공격', attribute: '요괴', power: 60, effect_desc: '[하이리스크] 사용 후 내 패를 2장 버리고, 생명력 15 감소.' },
  { card_id: 'A28', name: '처녀귀신의 곡소리', type: '공격', attribute: '요괴', power: 10, effect_desc: "대상은 다음 턴에 '특수' 카드를 사용할 수 없음." },
  { card_id: 'A29', name: '어둑시니의 시선', type: '공격', attribute: '요괴', power: 0, effect_desc: "대상의 '현재 생명력'의 20%만큼 고정 피해를 줌." },
  { card_id: 'A30', name: '달걀귀신의 포옹', type: '공격', attribute: '요괴', power: 15, effect_desc: '대상의 다음 턴 드로우 카드를 모든 유저에게 공개함.' },
  { card_id: 'A31', name: '기린의 발짓', type: '공격', attribute: '환수', power: 35, effect_desc: "대상이 '방어' 카드가 없다면 10 추가 피해. 사용 시 내 생명력 5 소모." },
  { card_id: 'A32', name: '해태의 불꽃', type: '공격', attribute: '환수', power: 25, effect_desc: "(광역) 모든 적에게 '화상' 상태 부여. 사용 시 내 패 1장 버림." },
  { card_id: 'A33', name: '삼족오의 비상', type: '공격', attribute: '환수', power: 45, effect_desc: '(광역) 필드의 모든 방어 카드 제거. [하이리스크] 내 생명력 20 감소.' },
  { card_id: 'A34', name: '불가살이의 먹성', type: '공격', attribute: '환수', power: 20, effect_desc: '입힌 최종 데미지 수치(방어 차감 후)만큼 내 생명력 회복.' },
  { card_id: 'A35', name: '청룡의 뇌전', type: '공격', attribute: '환수', power: 40, effect_desc: '타겟 유저는 이번 턴에 카드를 3장 이상 쓸 수 없음.' },
  { card_id: 'A36', name: '현무의 지진', type: '공격', attribute: '환수', power: 30, effect_desc: "(광역) 적들이 장착한 '도구' 카드를 전부 파괴. 내 패 1장 버림." },
  { card_id: 'A37', name: '주작의 깃털 폭풍', type: '공격', attribute: '환수', power: 10, effect_desc: '10 데미지씩 4번 무작위 적(업보 제외)에게 타격.' },
  { card_id: 'A38', name: '백호의 발톱질', type: '공격', attribute: '환수', power: 38, effect_desc: '공격 성공(대상의 생명력을 1이라도 깎음) 시 내 카드를 1장 뽑음.' },
  { card_id: 'A39', name: '용오름', type: '공격', attribute: '환수', power: 55, effect_desc: '(광역) [하이리스크] 사용 후 내 패를 전부 버리고 이번 턴을 강제 종료함.' },
  { card_id: 'A40', name: '신조의 일격', type: '공격', attribute: '환수', power: 70, effect_desc: '대상의 방어력을 100% 관통. 사용 후 내 생명력이 절반으로 깎임.' },
  { card_id: 'A41', name: '비격진천뢰', type: '공격', attribute: '도구', power: 50, effect_desc: '(광역) 장착 후 2턴 뒤에 발동됨. 발동 시 내 패를 2장 버림.' },
  { card_id: 'A42', name: '사인검의 참격', type: '공격', attribute: '도구', power: 15, effect_desc: '이번 턴에 내가 사용한 카드 1장당 데미지 5 증가.' },
  { card_id: 'A43', name: '칠성검의 빛', type: '공격', attribute: '무속', power: 25, effect_desc: "대상이 '요괴' 카드를 방어로 장착 중이면 데미지 2배." },
  { card_id: 'A44', name: '신기전 발사', type: '공격', attribute: '도구', power: 10, effect_desc: '적 1명에게 10 데미지씩 5번 연타. 내 패 2장을 무작위로 버림.' },
  { card_id: 'A45', name: '무당의 칼춤', type: '공격', attribute: '무속', power: 15, effect_desc: '이번 턴에 3번째로 사용하는 카드라면 공격력이 35로 증가.' },
  { card_id: 'A46', name: '환두대도의 일섬', type: '공격', attribute: '도구', power: 35, effect_desc: '대상의 생명력이 50% 이하일 때 데미지 2배.' },
  { card_id: 'A47', name: '화전민의 횃불', type: '공격', attribute: '도구', power: 15, effect_desc: '타겟이 장착한 방어 카드를 즉시 파괴하고 10의 추가 고정 데미지.' },
  { card_id: 'A48', name: '편전(애기살)', type: '공격', attribute: '도구', power: 20, effect_desc: "상대의 '반사' 방어 효과를 무시하고 타격." },
  { card_id: 'A49', name: '장군의 패기', type: '공격', attribute: '무속', power: 25, effect_desc: '(광역) 맞은 적들은 다음 턴 모든 공격 카드의 데미지가 10 감소.' },
  { card_id: 'A50', name: '무당의 신칼', type: '공격', attribute: '무속', power: 45, effect_desc: '이 공격으로 적 탈락 시, 패를 3장 뽑고 생명력 20 회복.' },

  // ==========================================
  // 🛡️ 방어 카드 (D01 ~ D50)
  // ==========================================
  { card_id: 'D01', name: '멍석 깔기', type: '방어', attribute: '도구', power: 15, effect_desc: '효과 없음.' },
  { card_id: 'D02', name: '나무 방패', type: '방어', attribute: '도구', power: 20, effect_desc: '효과 없음.' },
  { card_id: 'D03', name: '짚신 방어', type: '방어', attribute: '무속', power: 10, effect_desc: '장착 후 파괴될 때 덱에서 카드를 1장 뽑음.' },
  { card_id: 'D04', name: '두꺼운 무명천', type: '방어', attribute: '도구', power: 25, effect_desc: '효과 없음.' },
  { card_id: 'D05', name: '흙더미 쌓기', type: '방어', attribute: '무속', power: 30, effect_desc: '효과 없음.' },
  { card_id: 'D06', name: '대나무 울타리', type: '방어', attribute: '도구', power: 35, effect_desc: "'환수' 속성 공격에 데미지 -10 추가 차감." },
  { card_id: 'D07', name: '구들장', type: '방어', attribute: '도구', power: 40, effect_desc: '효과 없음.' },
  { card_id: 'D08', name: '돌담 쌓기', type: '방어', attribute: '무속', power: 45, effect_desc: '효과 없음.' },
  { card_id: 'D09', name: '무쇠 솥뚜껑', type: '방어', attribute: '도구', power: 15, effect_desc: '이 카드는 파괴되어도 남은 데미지가 내 생명력으로 넘어오지 않음.' },
  { card_id: 'D10', name: '대문 빗장', type: '방어', attribute: '도구', power: 30, effect_desc: "장착 중 적의 '패 조작/확인' 특수 카드의 타겟이 되지 않음." },
  { card_id: 'D11', name: '거북선 장갑', type: '방어', attribute: '도구', power: 50, effect_desc: '날아온 공격 피해의 30%를 공격자에게 반사함.' },
  { card_id: 'D12', name: '성주신의 가호', type: '방어', attribute: '무속', power: 20, effect_desc: '장착 중 매 턴 시작 시 생명력 5 회복. 파괴 시 10 피해를 입음.' },
  { card_id: 'D13', name: '도깨비 감투', type: '방어', attribute: '요괴', power: 0, effect_desc: '1턴 동안 타겟팅되지 않음 (은신). 내 턴이 오면 자동 파괴됨.' },
  { card_id: 'D14', name: '환웅의 신단수', type: '방어', attribute: '무속', power: 60, effect_desc: '파괴 시 나를 공격한 대상의 패를 1장 무작위 버리게 함.' },
  { card_id: 'D15', name: '장승의 결계', type: '방어', attribute: '무속', power: 30, effect_desc: '(팀전용/인접) 자신과 양옆 플레이어의 피해를 동시에 방어.' },
  { card_id: 'D16', name: '처마 밑 숨기', type: '방어', attribute: '무속', power: 0, effect_desc: '이번 턴에 받는 첫 번째 공격의 데미지를 0으로 무효화하고 파괴.' },
  { card_id: 'D17', name: '액막이 인형', type: '방어', attribute: '무속', power: 20, effect_desc: '모든 상태 이상(중독/화상/출혈) 부여를 1회 막아내고 파괴됨.' },
  { card_id: 'D18', name: '놋쇠 대야', type: '방어', attribute: '도구', power: 25, effect_desc: "장착 시 나에게 걸린 '화상' 상태 이상을 즉시 해제." },
  { card_id: 'D19', name: '부러진 화살촉', type: '방어', attribute: '도구', power: 30, effect_desc: '방어 중 타격받을 시 공격자에게 고정 데미지 10 반사.' },
  { card_id: 'D20', name: '한지 장막', type: '방어', attribute: '도구', power: 20, effect_desc: '장착 중 매 턴 시작 2장 드로우 시, 3장을 보고 1장을 버리는 선택 가능.' },
  { card_id: 'D21', name: '구미호의 유혹', type: '방어', attribute: '요괴', power: 30, effect_desc: '방어 중 공격을 받으면 공격자의 패 1장을 무작위로 버리게 함.' },
  { card_id: 'D22', name: '불가살이의 껍질', type: '방어', attribute: '환수', power: 40, effect_desc: "장착 중 '도구' 속성 공격 카드의 데미지를 절반으로 받음." },
  { card_id: 'D23', name: '저승의 문턱', type: '방어', attribute: '요괴', power: 10, effect_desc: '내 생명력이 0이 될 공격을 받을 때, 1회 한정 생명력 1로 생존 후 파괴.' },
  { card_id: 'D24', name: '짚신 인형', type: '방어', attribute: '무속', power: 20, effect_desc: "이 방어구를 뚫고 들어오는 데미지를 현재 '업보' 대상에게 전이함." },
  { card_id: 'D25', name: '여우 구슬의 빛', type: '방어', attribute: '요괴', power: 40, effect_desc: "파괴 시 덱에서 '요괴' 속성 카드 1장을 확정으로 패로 가져옴." },
  { card_id: 'D26', name: '물귀신의 물보라', type: '방어', attribute: '요괴', power: 30, effect_desc: '이번 턴에 나를 공격한 적은 다음 턴에 카드를 1장 덜 뽑음.' },
  { card_id: 'D27', name: '도깨비 장벽', type: '방어', attribute: '요괴', power: 50, effect_desc: '공격자가 공격 전 패를 1장 버리지 않으면 이 카드를 타격할 수 없음.' },
  { card_id: 'D28', name: '지옥의 가시덤불', type: '방어', attribute: '요괴', power: 35, effect_desc: '방어구를 타격한 적에게 데미지 15 고정 반사.' },
  { card_id: 'D29', name: '영혼의 방패', type: '방어', attribute: '요괴', power: 60, effect_desc: '내 패에 요괴 카드가 없을 경우 방어력이 0이 됨.' },
  { card_id: 'D30', name: '환각의 안개', type: '방어', attribute: '요괴', power: 30, effect_desc: '적의 공격 데미지를 0~100% 사이로 무작위 변경하여 받음.' },
  { card_id: 'D31', name: '삼신할매의 보자기', type: '방어', attribute: '무속', power: 40, effect_desc: '다음 턴 내 시작까지 어떤 상태 이상에도 걸리지 않음.' },
  { card_id: 'D32', name: '황금 갑옷', type: '방어', attribute: '도구', power: 80, effect_desc: '[리스크] 강력하지만 장착 중 매 턴 시작 시 내 패를 1장 버려야 함.' },
  { card_id: 'D33', name: '백호의 포효', type: '방어', attribute: '환수', power: 30, effect_desc: "공격받을 시 적을 '공포(다음 턴 공격 카드 사용 불가)' 상태로 만듦." },
  { card_id: 'D34', name: '금강역사의 방패', type: '방어', attribute: '무속', power: 100, effect_desc: "[리스크] 장착 중에는 내 턴에 '공격' 카드를 사용할 수 없음." },
  { card_id: 'D35', name: '연꽃 좌대', type: '방어', attribute: '무속', power: 40, effect_desc: '장착 중 매 턴 생명력 5 회복 및 상태 이상 면역. 파괴 시 패 1장 버림.' },
  { card_id: 'D36', name: '사방신의 문양', type: '방어', attribute: '환수', power: 50, effect_desc: "내 패에 '환수' 카드가 2장 이상 있으면 방어력이 80으로 증가." },
  { card_id: 'D37', name: '기린의 자비', type: '방어', attribute: '환수', power: 40, effect_desc: '파괴 시 모든 플레이어(자신 포함)의 생명력을 15 회복.' },
  { card_id: 'D38', name: '해태의 석상', type: '방어', attribute: '환수', power: 55, effect_desc: "장착 중 모든 '화염/화상' 광역 데미지와 도트 딜을 0으로 받음." },
  { card_id: 'D39', name: '용비늘 갑옷', type: '방어', attribute: '환수', power: 90, effect_desc: '매 타격마다 들어오는 데미지를 10씩 고정 차감함. (다단히트 카운터)' },
  { card_id: 'D40', name: '신령의 바둑판', type: '방어', attribute: '무속', power: 40, effect_desc: '장착 중 적이 공격 카드를 낼 때마다 내 생명력 2 감소 및 카드 1장 드로우.' },
  { card_id: 'D41', name: '팔만대장경의 벽', type: '방어', attribute: '도구', power: 60, effect_desc: "모든 적의 '광역' 공격 데미지를 무효화함. 단일 공격엔 정상 차감." },
  { card_id: 'D42', name: '오방색 천', type: '방어', attribute: '무속', power: 30, effect_desc: '요괴 및 환수 속성 공격 데미지를 항상 절반만 받음.' },
  { card_id: 'D43', name: '명경지수', type: '방어', attribute: '무속', power: 40, effect_desc: '내 현재 생명력이 30 이하일 경우 방어력이 100으로 상승.' },
  { card_id: 'D44', name: '국궁의 방비', type: '방어', attribute: '도구', power: 25, effect_desc: '장착 중 내가 사용하는 원거리(도구) 공격 카드의 데미지가 +10 증가.' },
  { card_id: 'D45', name: '철옹성', type: '방어', attribute: '도구', power: 150, effect_desc: '[리스크] 장착 시 내 남은 생명력의 절반을 소모함.' },
  { card_id: 'D46', name: '보이지 않는 손', type: '방어', attribute: '요괴', power: 30, effect_desc: '파괴될 때 공격자의 패 1장을 내 패로 훔쳐옴.' },
  { card_id: 'D47', name: '얼음 계곡의 결계', type: '방어', attribute: '환수', power: 40, effect_desc: "방어 중 공격한 적을 '빙결(다음 턴 드로우 불가)' 상태로 만듦." },
  { card_id: 'D48', name: '선녀의 옷자락', type: '방어', attribute: '환수', power: 20, effect_desc: '파괴되지 않고 내 턴이 돌아오면 패를 1장 더 뽑음.' },
  { card_id: 'D49', name: '단군의 숨결', type: '방어', attribute: '무속', power: 70, effect_desc: "파괴 시 덱에서 '환웅' 또는 '환수' 카드 1장 서치. 생명력 10 감소." },
  { card_id: 'D50', name: '신시의 성벽', type: '방어', attribute: '무속', power: 200, effect_desc: '[리스크] 게임 중 단 한 번만 장착 가능. 장착 시 패를 3장 버려야 함.' },

  // ==========================================
  // 🔮 특수 카드 (S01 ~ S50)
  // ==========================================
  { card_id: 'S01', name: '보리밥 한 그릇', type: '특수', attribute: '무속', power: 0, effect_desc: '생명력 10 회복.' },
  { card_id: 'S02', name: '맑은 샘물', type: '특수', attribute: '무속', power: 0, effect_desc: '내 패를 1장 버리고 생명력 20 회복.' },
  { card_id: 'S03', name: '짚신 교체', type: '특수', attribute: '도구', power: 0, effect_desc: '내 패를 1장 버리고 카드를 2장 뽑음.' },
  { card_id: 'S04', name: '소문 퍼뜨리기', type: '특수', attribute: '무속', power: 0, effect_desc: "지정한 유저를 현재 턴의 '업보' 대상으로 강제 변경함." },
  { card_id: 'S05', name: '주머니 뒤지기', type: '특수', attribute: '도구', power: 0, effect_desc: '덱에서 가장 위에 있는 3장을 보고 순서를 조작함.' },
  { card_id: 'S06', name: '몽달귀신의 장난', type: '특수', attribute: '요괴', power: 0, effect_desc: '지정한 유저의 손에서 카드 1장을 무작위로 버리게 함.' },
  { card_id: 'S07', name: '굿판 벌이기', type: '특수', attribute: '무속', power: 0, effect_desc: '생명력을 10 소모하고 묘지에서 무작위 카드 2장을 가져옴.' },
  { card_id: 'S08', name: '정화의 소금', type: '특수', attribute: '무속', power: 0, effect_desc: '내게 걸린 모든 상태 이상과 디버프(공격력 감소 등)를 즉시 제거.' },
  { card_id: 'S09', name: '산길 안내', type: '특수', attribute: '무속', power: 0, effect_desc: "덱에서 '도구' 타입 카드 1장을 찾아서 패로 가져옴." },
  { card_id: 'S10', name: '부지런한 일손', type: '특수', attribute: '도구', power: 0, effect_desc: '이번 턴에 카드를 무제한 내는 대신, 턴 종료 시 생명력 15 감소.' },
  { card_id: 'S11', name: '엽전 꾸러미', type: '특수', attribute: '도구', power: 0, effect_desc: '생명력을 5 소모하고 카드를 2장 뽑음.' },
  { card_id: 'S12', name: '산삼 추출액', type: '특수', attribute: '도구', power: 0, effect_desc: '생명력을 30 회복하는 대신, 다음 턴에 카드를 뽑지 못함.' },
  { card_id: 'S13', name: '만파식적', type: '특수', attribute: '환수', power: 0, effect_desc: '[하이리스크] 모든 플레이어의 패를 전부 버리게 하고 새로 3장씩 뽑게 함.' },
  { card_id: 'S14', name: '운명의 실타래', type: '특수', attribute: '무속', power: 0, effect_desc: '이번 턴에 누군가 나를 공격하면, 그 데미지를 업보 대상에게 리다이렉트함.' },
  { card_id: 'S15', name: '제사상 차림', type: '특수', attribute: '무속', power: 0, effect_desc: '패를 1장 버리고 묘지에서 원하는 공격 카드 1장을 패로 가져옴.' },
  { card_id: 'S16', name: '도깨비 방망이(금)', type: '특수', attribute: '요괴', power: 0, effect_desc: '패를 전부 버리고 카드를 5장 새로 뽑음.' },
  { card_id: 'S17', name: '도깨비 방망이(은)', type: '특수', attribute: '요괴', power: 0, effect_desc: '필드의 모든 방어 카드를 파괴하고 파괴된 수만큼 생명력 회복.' },
  { card_id: 'S18', name: '여우의 변신술', type: '특수', attribute: '요괴', power: 0, effect_desc: '다음 턴 내 시작 전까지 내 생명력과 장착 상태를 숨김 (UI 블라인드).' },
  { card_id: 'S19', name: '지옥의 부름', type: '특수', attribute: '요괴', power: 0, effect_desc: '생명력을 15 소모하여 묘지에서 가장 데미지가 높은 요괴 카드 1장 즉시 발동.' },
  { card_id: 'S20', name: '장산범의 흉내', type: '특수', attribute: '요괴', power: 0, effect_desc: "직전에 누군가 사용했던 '특수' 카드 효과를 그대로 복사하여 발동." },
  { card_id: 'S21', name: '도깨비 장난', type: '특수', attribute: '요괴', power: 0, effect_desc: '모든 유저의 패를 시계 방향으로 통째로 한 칸씩 넘김.' },
  { card_id: 'S22', name: '개기일식', type: '특수', attribute: '무속', power: 0, effect_desc: "이번 턴 한정, '업보' 대상을 무시하고 누구나 칠 수 있게 룰을 해제함." },
  { card_id: 'S23', name: '홍익인간', type: '특수', attribute: '환수', power: 0, effect_desc: '현재 생명력이 가장 낮은 유저와 가장 높은 유저의 생명력을 둘의 평균값으로 맞춤.' },
  { card_id: 'S24', name: '부적 붙이기', type: '특수', attribute: '무속', power: 0, effect_desc: '지정한 유저의 장착된 방어 카드의 효과와 방어력을 이번 턴만 0으로 만듦.' },
  { card_id: 'S25', name: '곡두각시의 춤', type: '특수', attribute: '요괴', power: 0, effect_desc: '대상의 패를 무작위로 1장 뽑아 타겟 유저(자신 포함)에게 강제 사용하게 함.' },
  { card_id: 'S26', name: '까마귀의 불운', type: '특수', attribute: '요괴', power: 0, effect_desc: '지정한 유저의 패를 1장 파괴하고 그 유저에게 5 피해.' },
  { card_id: 'S27', name: '달그락거리는 뼈', type: '특수', attribute: '요괴', power: 0, effect_desc: '묘지의 요괴 카드 3장을 덱으로 되돌리고 셔플 후 1장 드로우.' },
  { card_id: 'S28', name: '그림자 밟기', type: '특수', attribute: '요괴', power: 0, effect_desc: '지정한 유저가 나와 패 장수가 같아질 때까지 카드를 버리게 함.' },
  { card_id: 'S29', name: '밤의 장막', type: '특수', attribute: '요괴', power: 0, effect_desc: '1턴 동안 모든 유저의 대상 지정 타겟팅을 무작위로 만듦.' },
  { card_id: 'S30', name: '금기(禁忌) 선포', type: '특수', attribute: '무속', power: 0, effect_desc: "다음 턴 시작 시점까지 누구도 '공격' 카드를 사용할 수 없음. 내 생명력 10 감소." },
  { card_id: 'S31', name: '요괴 행진', type: '특수', attribute: '요괴', power: 0, effect_desc: '이번 턴에 사용하는 모든 요괴 카드의 자해(생명력 감소) 페널티를 무시함.' },
  { card_id: 'S32', name: '환수의 울음', type: '특수', attribute: '환수', power: 0, effect_desc: "이번 턴에 발동하는 모든 '환수' 속성 데미지를 2배로 증가시킴." },
  { card_id: 'S33', name: '무당의 강신', type: '특수', attribute: '무속', power: 0, effect_desc: '내 생명력을 절반으로 깎고, 덱에서 원하는 카드 3장을 패로 가져옴.' },
  { card_id: 'S34', name: '대장간의 불꽃', type: '특수', attribute: '도구', power: 0, effect_desc: "내 패에 있는 모든 '도구' 카드의 공격/방어 수치를 영구적으로 +10 강화함." },
  { card_id: 'S35', name: '윤회 사상', type: '특수', attribute: '무속', power: 0, effect_desc: '패를 모두 버리고, 이번 게임에서 내가 버린 패만큼 새로 뽑음.' },
  { card_id: 'S36', name: '선녀와 나무꾼', type: '특수', attribute: '환수', power: 0, effect_desc: "\"도구\" 카드를 1장 버리고 '환수' 카드를 덱에서 2장 찾아옴." },
  { card_id: 'S37', name: '해태의 재판', type: '특수', attribute: '환수', power: 0, effect_desc: '현재 생명력이 가장 높은 유저에게 무조건 25 고정 피해를 줌.' },
  { card_id: 'S38', name: '용의 여의주', type: '특수', attribute: '환수', power: 0, effect_desc: '사용 즉시 생명력 20 회복 및 다음 턴부터 매 턴 시작 드로우 +1장.' },
  { card_id: 'S39', name: '비형랑의 주문', type: '특수', attribute: '요괴', power: 0, effect_desc: '생명력 15를 소모하여 내 패의 요괴 카드 수 × 10만큼 모든 적 피해.' },
  { card_id: 'S40', name: '단군 신화의 교훈', type: '특수', attribute: '무속', power: 0, effect_desc: '이번 턴에 더 이상 카드를 쓰지 않고 턴 종료 시, 다음 턴에 4장을 뽑음.' },
  { card_id: 'S41', name: '옥황상제의 칙명', type: '특수', attribute: '무속', power: 0, effect_desc: '[궁극] 모든 유저의 생명력을 40으로 고정시킴. (게임 후반 강제 돌입)' },
  { card_id: 'S42', name: '저승길 안내서', type: '특수', attribute: '요괴', power: 0, effect_desc: '내 패 2장을 버리고 상대 묘지에서 원하는 카드 1장을 내 패로 훔침.' },
  { card_id: 'S43', name: '천지개벽', type: '특수', attribute: '무속', power: 0, effect_desc: '[궁극] 필드의 모든 방어구 파괴, 모든 패 파괴 후 각자 딱 2장씩만 드로우.' },
  { card_id: 'S44', name: '전설의 고향', type: '특수', attribute: '요괴', power: 0, effect_desc: '이번 게임에서 이미 탈락한 플레이어 1명당 카드를 2장씩 뽑음.' },
  { card_id: 'S45', name: '도깨비 시장', type: '특수', attribute: '도구', power: 0, effect_desc: '내 패 1장을 무작위 상대의 패 1장과 영구 교환함.' },
  { card_id: 'S46', name: '신시의 강림', type: '특수', attribute: '환수', power: 0, effect_desc: '생명력을 30 소모하여, 즉시 대상 1명의 남은 생명력을 1로 만듦.' },
  { card_id: 'S47', name: '백귀야행', type: '특수', attribute: '요괴', power: 0, effect_desc: '묘지에 쌓인 요괴 카드 1장당 무작위 적에게 3 데미지씩 난사함.' },
  { card_id: 'S48', name: '천부인의 빛', type: '특수', attribute: '무속', power: 0, effect_desc: '[특수승리] 이 카드 사용 후 다음 내 턴이 돌아올 때까지 생명력이 100 이상 유지되면 승리.' },
  { card_id: 'S49', name: '무릉도원의 꿈', type: '특수', attribute: '무속', power: 0, effect_desc: '다음 내 턴까지 무적(모든 데미지/효과 무시)이 되지만, 내 패를 모두 버려야 함.' },
  { card_id: 'S50', name: '환웅의 숨결', type: '특수', attribute: '환수', power: 0, effect_desc: '[궁극] 내 생명력을 1로 만들고, 남은 모든 적에게 50의 고정 방어 관통 데미지.' },
];

async function main() {
  console.log('카드 150종 시드 시작...');

  let inserted = 0;
  let updated = 0;

  for (const card of cards) {
    const result = await prisma.card.upsert({
      where: { card_id: card.card_id },
      update: {
        name: card.name,
        type: card.type,
        attribute: card.attribute,
        power: card.power,
        effect_desc: card.effect_desc,
      },
      create: card,
    });
    // upsert는 create/update 구분이 어려우므로 단순 카운트
    inserted++;
  }

  console.log(`✅ 카드 ${inserted}종 upsert 완료 (공격 50 / 방어 50 / 특수 50)`);
}

main()
  .catch(e => {
    console.error('시드 오류:', e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
