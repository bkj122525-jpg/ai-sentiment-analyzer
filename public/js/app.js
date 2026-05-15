/* 
  03. 프론트엔드 기능 구현 (app.js)
  이 파일은 사용자의 입력을 처리하고, 서버 API를 호출하며, 결과를 화면에 표시하는 역할을 합니다.
*/

document.addEventListener("DOMContentLoaded", () => {
    // --- 1. DOM 요소 선택 (Elements) ---
    const textarea = document.querySelector("#sentimentText");
    const analyzeButton = document.querySelector("#analyzeButton");
    const charCount = document.querySelector("#charCount");
    const errorMessage = document.querySelector("#errorMessage");

    const modalBackdrop = document.querySelector("#resultModalBackdrop");
    const modalCloseButton = document.querySelector("#modalCloseButton");
    const modalConfirmButton = document.querySelector("#modalConfirmButton");

    const resultLabel = document.querySelector("#resultLabel");
    const resultConfidence = document.querySelector("#resultConfidence");
    const resultReason = document.querySelector("#resultReason");

    // --- 2. 감성별 색상 매핑 (Colors) ---
    const sentimentColors = {
        positive: "#00754A", // 긍정: 스타벅스 그린 계열
        negative: "#c82014", // 부정: 빨간색
        neutral: "rgba(0,0,0,0.58)" // 중립: 회색
    };

    // --- 3. 글자 수 실시간 업데이트 ---
    textarea.addEventListener("input", () => {
        const length = textarea.value.length;
        charCount.textContent = `${length.toLocaleString()} / 1,000`;
        
        // 글자 수가 넘어가면 빨간색으로 표시
        if (length > 1000) {
            charCount.style.color = "var(--color-error)";
        } else {
            charCount.style.color = "var(--color-text-sub)";
        }
        
        // 에러 메시지 초기화
        if (length > 0) {
            errorMessage.textContent = "";
        }
    });

    // --- 4. 감성 분석 버튼 클릭 이벤트 ---
    analyzeButton.addEventListener("click", async () => {
        const text = textarea.value.trim();

        // [검증 1] 빈 값 체크
        if (!text) {
            errorMessage.textContent = "분석할 텍스트를 입력해주세요.";
            textarea.focus();
            return;
        }

        // [검증 2] 글자 수 체크
        if (text.length > 1000) {
            errorMessage.textContent = "텍스트는 최대 1,000자까지 입력할 수 있습니다.";
            return;
        }

        // --- 로딩 상태 시작 ---
        setLoading(true);
        errorMessage.textContent = "";

        try {
            // [API 호출] 백엔드로 데이터 전송
            const response = await fetch("/api/analyze", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ text })
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || "감성 분석 중 문제가 발생했습니다.");
            }

            // [성공 결과 표시] 모달에 데이터 바인딩 및 열기
            showResult(result.data);

        } catch (error) {
            // [에러 처리] 네트워크 에러 또는 서버 에러 표시
            console.error("Analysis Error:", error);
            errorMessage.textContent = error.message || "서버와 연결할 수 없습니다. 네트워크 상태를 확인해주세요.";
        } finally {
            // --- 로딩 상태 종료 ---
            setLoading(false);
        }
    });

    // --- 5. 유틸리티 함수들 (Functions) ---

    // 로딩 상태 설정 함수
    function setLoading(isLoading) {
        if (isLoading) {
            analyzeButton.disabled = true;
            analyzeButton.textContent = "분석 중...";
        } else {
            analyzeButton.disabled = false;
            analyzeButton.textContent = "감성분석";
        }
    }

    // 결과 모달 표시 함수
    function showResult(data) {
        // data 형식: { sentiment, sentimentLabel, confidence, reason }
        resultLabel.textContent = data.sentimentLabel;
        resultLabel.style.color = sentimentColors[data.sentiment] || sentimentColors.neutral;
        resultConfidence.textContent = `신뢰도 ${data.confidence}%`;
        resultReason.innerHTML = data.reason.replace(/\n/g, "<br>"); // 줄바꿈 처리

        // 모달 열기
        modalBackdrop.classList.add("active");
    }

    // 모달 닫기 함수
    function closeModal() {
        modalBackdrop.classList.remove("active");
    }

    // --- 6. 모달 닫기 이벤트 리스너 ---
    modalCloseButton.addEventListener("click", closeModal);
    modalConfirmButton.addEventListener("click", closeModal);

    // 모달 배경(어두운 부분) 클릭 시 닫기
    modalBackdrop.addEventListener("click", (e) => {
        if (e.target === modalBackdrop) closeModal();
    });

    // ESC 키 입력 시 닫기
    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && modalBackdrop.classList.contains("active")) {
            closeModal();
        }
    });
});
