import { useState } from 'react';
import {
  PART0_TITLE,
  PART0_GUIDE,
  PERSONAL_INFO_FIELDS,
  PART1_TITLE,
  PART1_GUIDE,
  COMPETENCY_CATEGORIES,
  PART2_TITLE,
  PART2_GUIDE,
  CAREER_ORIENTATION_QUESTION,
  CAREER_ORIENTATION_OPTIONS,
  CAREER_OPEN_QUESTIONS,
} from '../data/survey_data';
import './SurveyPage.css';

type Step = 0 | 1 | 2;

export default function SurveyPage() {
  const [step, setStep] = useState<Step>(0);

  // Part 0 state
  const [personalInfo, setPersonalInfo] = useState<Record<string, string>>({});

  // Part 1 state – competency scores
  const [competencyScores, setCompetencyScores] = useState<
    Record<string, number>
  >({});

  // Part 2 state
  const [careerOrientation, setCareerOrientation] = useState<string>('');
  const [careerAnswers, setCareerAnswers] = useState<Record<string, string>>(
    {},
  );

  const [submitted, setSubmitted] = useState(false);

  const handlePersonalInfoChange = (id: string, value: string) => {
    setPersonalInfo((prev) => ({ ...prev, [id]: value }));
  };

  const handleScoreChange = (questionId: string, score: number) => {
    setCompetencyScores((prev) => ({ ...prev, [questionId]: score }));
  };

  const handleCareerAnswerChange = (id: string, value: string) => {
    setCareerAnswers((prev) => ({ ...prev, [id]: value }));
  };

  const handleSubmit = () => {
    const result = {
      personalInfo,
      competencyScores,
      careerOrientation,
      careerAnswers,
    };
    console.log('Survey submitted:', result);
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div className="survey-container">
        <div className="survey-complete">
          <h2>설문이 완료되었습니다.</h2>
          <p>IDP 수립을 위한 소중한 응답에 감사드립니다.</p>
          <button
            className="btn btn-primary"
            onClick={() => {
              setSubmitted(false);
              setStep(0);
            }}
          >
            처음으로 돌아가기
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="survey-container">
      <header className="survey-header">
        <h1>IDP 설문조사</h1>
        <p className="survey-subtitle">
          개인개발계획(IDP) 수립을 위한 설문조사입니다.
        </p>

        {/* Step Indicator */}
        <div className="step-indicator">
          {[0, 1, 2].map((s) => (
            <button
              key={s}
              className={`step-dot ${step === s ? 'active' : ''} ${step > s ? 'done' : ''}`}
              onClick={() => setStep(s as Step)}
            >
              <span className="step-number">{s}</span>
              <span className="step-label">
                {s === 0
                  ? '인적정보'
                  : s === 1
                    ? '역량 진단'
                    : '커리어 진단'}
              </span>
            </button>
          ))}
        </div>
      </header>

      {/* ============ Part 0 ============ */}
      {step === 0 && (
        <section className="survey-section">
          <div className="section-header">
            <h2>{PART0_TITLE}</h2>
            <div className="guide-box">{PART0_GUIDE}</div>
          </div>

          <div className="form-grid">
            {PERSONAL_INFO_FIELDS.map((field, idx) => (
              <div className="form-field" key={field.id}>
                <label htmlFor={field.id}>
                  <span className="field-number">{idx + 1}.</span>{' '}
                  {field.label}
                  {field.tip && (
                    <span className="field-tip">Tip: {field.tip}</span>
                  )}
                </label>
                <input
                  id={field.id}
                  type={field.type === 'date' ? 'date' : 'text'}
                  placeholder={field.example ? `예: ${field.example}` : ''}
                  value={personalInfo[field.id] ?? ''}
                  onChange={(e) =>
                    handlePersonalInfoChange(field.id, e.target.value)
                  }
                />
              </div>
            ))}
          </div>

          <div className="nav-buttons">
            <div />
            <button className="btn btn-primary" onClick={() => setStep(1)}>
              다음: 역량 진단 &rarr;
            </button>
          </div>
        </section>
      )}

      {/* ============ Part 1 ============ */}
      {step === 1 && (
        <section className="survey-section">
          <div className="section-header">
            <h2>{PART1_TITLE}</h2>
            <div className="guide-box">
              <p>
                <strong>목적:</strong> {PART1_GUIDE.purpose}
              </p>
              <p>
                <strong>척도:</strong> {PART1_GUIDE.scale}
              </p>
              <div className="scale-legend">
                {PART1_GUIDE.scaleLabels.map((s) => (
                  <span key={s.value} className="scale-item">
                    <span className="scale-value">{s.value}</span>
                    <span className="scale-label">{s.label}</span>
                  </span>
                ))}
              </div>
            </div>
          </div>

          {COMPETENCY_CATEGORIES.map((cat, catIdx) => (
            <div className="competency-category" key={cat.id}>
              <h3>
                {catIdx + 1}. {cat.title} ({cat.titleEn})
              </h3>

              {cat.questions.map((q) => (
                <div className="competency-question" key={q.id}>
                  <div className="question-text">
                    <span className="question-tag">({q.tag})</span> {q.text}
                  </div>
                  <div className="likert-group">
                    {PART1_GUIDE.scaleLabels.map((s) => (
                      <label
                        key={s.value}
                        className={`likert-option ${competencyScores[q.id] === s.value ? 'selected' : ''}`}
                      >
                        <input
                          type="radio"
                          name={q.id}
                          value={s.value}
                          checked={competencyScores[q.id] === s.value}
                          onChange={() => handleScoreChange(q.id, s.value)}
                        />
                        <span className="likert-value">{s.value}</span>
                        <span className="likert-label">{s.label}</span>
                      </label>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ))}

          <div className="nav-buttons">
            <button className="btn btn-secondary" onClick={() => setStep(0)}>
              &larr; 이전: 인적정보
            </button>
            <button className="btn btn-primary" onClick={() => setStep(2)}>
              다음: 커리어 진단 &rarr;
            </button>
          </div>
        </section>
      )}

      {/* ============ Part 2 ============ */}
      {step === 2 && (
        <section className="survey-section">
          <div className="section-header">
            <h2>{PART2_TITLE}</h2>
            <div className="guide-box">{PART2_GUIDE}</div>
          </div>

          {/* 문항 1: 커리어 지향성 */}
          <div className="career-orientation">
            <h3>문항 1. 커리어 지향성 (객관식 - 단일 선택)</h3>
            <p className="orientation-question">
              {CAREER_ORIENTATION_QUESTION}
            </p>

            <div className="orientation-options">
              {CAREER_ORIENTATION_OPTIONS.map((opt) => (
                <label
                  key={opt.id}
                  className={`orientation-card ${careerOrientation === opt.id ? 'selected' : ''}`}
                >
                  <input
                    type="radio"
                    name="careerOrientation"
                    value={opt.id}
                    checked={careerOrientation === opt.id}
                    onChange={() => setCareerOrientation(opt.id)}
                  />
                  <div className="orientation-content">
                    <strong>
                      {opt.label} ({opt.labelEn})
                    </strong>
                    <span>{opt.description}</span>
                  </div>
                </label>
              ))}
            </div>
          </div>

          {/* 문항 2: 서술형 */}
          <div className="career-open">
            <h3>문항 2. 커리어 목표 및 고민 (서술형)</h3>

            {CAREER_OPEN_QUESTIONS.map((q) => (
              <div className="open-question" key={q.id}>
                <label htmlFor={q.id}>
                  <strong>[{q.label}]</strong> {q.question}
                </label>
                {q.example && (
                  <p className="example-hint">예: {q.example}</p>
                )}
                <textarea
                  id={q.id}
                  rows={4}
                  placeholder={
                    q.example ? `예: ${q.example}` : '자유롭게 작성해 주세요.'
                  }
                  value={careerAnswers[q.id] ?? ''}
                  onChange={(e) =>
                    handleCareerAnswerChange(q.id, e.target.value)
                  }
                />
              </div>
            ))}
          </div>

          <div className="nav-buttons">
            <button className="btn btn-secondary" onClick={() => setStep(1)}>
              &larr; 이전: 역량 진단
            </button>
            <button className="btn btn-submit" onClick={handleSubmit}>
              설문 제출하기
            </button>
          </div>
        </section>
      )}
    </div>
  );
}
