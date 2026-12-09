/* 표본 — 가상 기관(한빛시청 기록관)의 가상 연간 기록관리 업무계획입니다.
   업무명·담당자는 표본을 위해 지어낸 값이며 실존 인물·기관과 관계가 없습니다.
   기준 연도는 2026년, 기준일은 2026-12-10입니다. */

const BAD_KO = `업무ID,업무,구분,근거,시기,담당,산출물,예산,점검,위험,비고
Y-01,기록물 생산현황 통보,생산·분류,법 제19조⑦,2026-06-10,김기록,생산현황 통보서,,중간 점검,,기한(5.31) 이후로 잡힘
Y-02,전년도 기록물 이관,이관·인수,법 제19조②,2026-11,김기록,이관목록,,,,
Y-03,영구보존 기록물 이관,이관·인수,,2026-12,김기록,이관목록,,,,
Y-04,보존기간 경과 기록물 평가계획,평가·폐기,법 제27조,2026-12,박평가,,,,,
Y-05,폐기 집행,평가·폐기,법 제27조,2026-12,박평가,폐기목록,,,,
Y-06,이관 전 공개여부 재분류,공개·비밀,법 제35조①,2026-12,이공개,,,,,
Y-07,서고 온·습도 점검,보존·시설,법 제28조,연중,,점검일지,,월 1회,,
Y-08,전 직원 기록관리 교육,교육·역량,,2026-12,김기록,교육결과,,,,
Y-09,기록물관리 자체 점검,점검·환류,,2026-12,김기록,점검결과,,,,
Y-10,웹·메신저 중요기록물 등록,생산·분류,시행령 제21조,2026-12,이공개,,,,,
Y-11,개인정보 포함 기록물 점검,보안·개인정보,,2026-12,최서고,점검결과,,,,
Y-12,기록물 접근권한 정비,보안·개인정보,법 제19조①,2026-02,김기록,권한대장,,,,
`;

const CLEAN_KO = `업무ID,업무,구분,근거,시기,담당,산출물,예산,점검,위험,비고
Y-01,기록관리기준표 정비·고시,생산·분류,법 제19조①,2026-12,김기록,기록관리기준표,1,12월 이사회 보고,기준표 변경이 시스템에 반영되지 않을 위험,
Y-02,기록물 생산현황 통보,생산·분류,법 제19조⑦,2026-05,김기록,생산현황 통보서,,5월 15일 내부 마감,집계 누락 위험,기한 5.31
Y-03,회의록·시청각기록물 생산 점검,생산·분류,법 제17조,2026-06,한교육,회의록 대장,,분기 표본 점검,회의록 미작성 위험,
Y-04,공식문서 외 중요기록물 등록,생산·분류,시행령 제21조,2026-03,이공개,등록대장,,월별 등록 건수 확인,웹 게시물 삭제로 원본 소실 위험,
Y-05,전년도 기록물 이관,이관·인수,법 제19조②,2026-02,김기록,이관목록,2,이관 전 목록 대조,이관 중 누락·순서 뒤바뀜 위험,
Y-06,영구보존 기록물 이관,이관·인수,법 제19조③,2026-03,박평가,이관목록,2,이관 검수표 확인,이관 뒤 원본 소재 불명 위험,
Y-07,전자기록물 이관·검수,이관·인수,법 제19조④,2026-03,박평가,이관검수 결과,3,무결성 값 대조,변환 손실·형식 미지원 위험,
Y-08,이관 전 정리·목록 대조,이관·인수,법 제19조②,2026-01,김기록,대조 결과,,2인 대조 확인,철·건 번호 불일치 위험,
Y-09,보존기간 경과 기록물 평가계획,평가·폐기,법 제27조,2026-03,박평가,평가계획,1,분기별 진행 점검,평가 대상 누락 위험,
Y-10,기록물평가심의회 운영,평가·폐기,법 제27조의2,2026-05,박평가,심의록,,회의 2주 전 자료 배포,심의 없이 폐기될 위험,
Y-11,폐기 집행·폐기등록부,평가·폐기,법 제27조,2026-06,박평가,폐기등록부,1,폐기 집행 입회 확인,폐기물 유출 위험,
Y-12,이관 전 공개여부 재분류,공개·비밀,법 제35조①,2026-02,이공개,재분류 목록,,2인 재분류 검토,비공개 사유 누락 위험,
Y-13,비공개 기록물 5년 주기 재분류,공개·비밀,법 제35조②,2026-09,이공개,재분류 목록,,5년 도래 목록 대조,주기 도래 기록물 누락 위험,
Y-14,30년 경과 비공개 기록물 공개 심사,공개·비밀,법 제35조③,2026-09,이공개,공개 심사 결과,,심사 대상 전수 확인,공개 원칙 적용 누락 위험,
Y-15,비밀기록물 보호기간·보존기간 점검,공개·비밀,법 제33조,2026-08,이공개,점검 결과,,반기 점검,보호기간 만료 뒤 방치 위험,
Y-16,서고 온·습도·조도 점검,보존·시설,법 제28조·시행규칙,연중,최서고,점검일지,,일 1회 기록·월 1회 보고,기준 이탈·곰팡이 위험,
Y-17,보존기록물 정수점검,보존·시설,법 제19조①,2026-06,최서고,정수점검 결과,2,서가 단위 대조,소장 기록물 소재 불명 위험,
Y-18,중요 기록물 이중보존 점검,보존·시설,법 제21조,2026-05,최서고,이중보존 목록,2,매체별 복제본 확인,재난 시 원본만 남는 위험,
Y-19,재난 대비·모의훈련,보존·시설,법 제28조,2026-04,최서고,훈련 결과,1,훈련 뒤 개선 조치 확인,서고 침수·화재 위험,
Y-20,기록물 접근권한 정비,보안·개인정보,법 제19조①,2026-01,최서고,권한대장,,반기 권한 검토,퇴사자 계정 잔존 위험,
Y-21,개인정보 포함 기록물 점검,보안·개인정보,개인정보 보호법,2026-07,이공개,점검 결과,,표본 200건 점검,개인정보 노출 위험,
Y-22,전 직원 기록관리 교육,교육·역량,법 제30조·시행령,2026-05,한교육,교육 결과,1,교육 뒤 퀴즈 확인,담당자 부재 시 공백 위험,
Y-23,기록물관리 자체 점검,점검·환류,법 제19조⑧,2026-08,한교육,점검 결과,,분기 자체 점검,지적사항 방치 위험,
Y-24,시정조치 이행 확인,점검·환류,법 제19조⑨,2026-10,한교육,이행 결과,,시정조치 이행률 확인,같은 지적 반복 위험,
`;

const BAD_EN = `Task ID,Task,Area,Legal basis,Timing,Owner,Output,Budget,Review,Risk,Note
Y-01,Annual production status report,Production,Act art. 19(7),2026-06-10,J. Kim,Production status report,,Mid-year check,,Scheduled after the 31 May deadline
Y-02,Transfer of last year's records,Transfer,Act art. 19(2),2026-11,J. Kim,Transfer list,,,,
Y-03,Transfer of permanent records,Transfer,,2026-12,J. Kim,Transfer list,,,,
Y-04,Appraisal plan for expired retention,Appraisal,Act art. 27,2026-12,H. Park,,,,,
Y-05,Destruction execution and register,Appraisal,Act art. 27,2026-12,H. Park,Destruction list,,,,
Y-06,Access classification before transfer,Access,Act art. 35(1),2026-12,S. Lee,,,,,
Y-07,Stack environment check,Preservation,Act art. 28,All year,,Check log,,Monthly,,
Y-08,Records training for all staff,Training,,2026-12,J. Kim,Training result,,,,
Y-09,Internal records management check,Review,,2026-12,J. Kim,Check result,,,,
Y-10,Registration of non-formal records,Production,Decree art. 21,2026-12,S. Lee,,,,,
Y-11,Personal data in records check,Security,,2026-12,M. Choi,Check result,,,,
Y-12,Access rights review,Security,Act art. 19(1),2026-02,J. Kim,Access register,,,,
`;

const CLEAN_EN = `Task ID,Task,Area,Legal basis,Timing,Owner,Output,Budget,Review,Risk,Note
Y-01,Records management baseline revision,Production,Act art. 19(1),2026-12,J. Kim,Records management baseline,1,Board report in December,Risk that baseline changes never reach the system,
Y-02,Annual production status report,Production,Act art. 19(7),2026-05,J. Kim,Production status report,,Internal cut-off 15 May,Risk of missing counts,Deadline 31 May
Y-03,Minutes and audiovisual records check,Production,Act art. 17,2026-06,E. Han,Minutes register,,Quarterly sample check,Risk that minutes are not written,
Y-04,Registration of non-formal records,Production,Decree art. 21,2026-03,S. Lee,Registration register,,Monthly count check,Risk of loss when web posts are deleted,
Y-05,Transfer of last year's records,Transfer,Act art. 19(2),2026-02,J. Kim,Transfer list,2,List reconciliation before transfer,Risk of omission or misordering in transfer,
Y-06,Transfer of permanent records,Transfer,Act art. 19(3),2026-03,H. Park,Transfer list,2,Inspection sheet checked,Risk that originals cannot be located after transfer,
Y-07,Electronic records transfer and inspection,Transfer,Act art. 19(4),2026-03,H. Park,Transfer inspection result,3,Fixity values compared,Risk of conversion loss or unsupported format,
Y-08,Arrangement and list reconciliation before transfer,Transfer,Act art. 19(2),2026-01,J. Kim,Reconciliation result,,Two-person check,Risk of file and item number mismatch,
Y-09,Appraisal plan for expired retention,Appraisal,Act art. 27,2026-03,H. Park,Appraisal plan,1,Quarterly progress check,Risk that appraisal targets are missed,
Y-10,Records appraisal committee,Appraisal,Act art. 27-2,2026-05,H. Park,Committee minutes,,Papers sent two weeks before the meeting,Risk of destruction without review,
Y-11,Destruction execution and register,Appraisal,Act art. 27,2026-06,H. Park,Destruction register,1,Witnessed during destruction,Risk of records leaking out,
Y-12,Access classification before transfer,Access,Act art. 35(1),2026-02,S. Lee,Reclassification list,,Two-person review,Risk of missing closure reasons,
Y-13,Five-year review of closed records,Access,Act art. 35(2),2026-09,S. Lee,Reclassification list,,Five-year due list compared,Risk of missing records whose cycle is due,
Y-14,Thirty-year release review,Access,Act art. 35(3),2026-09,S. Lee,Release review result,,All due records reviewed,Risk that the release principle is not applied,
Y-15,Classified records period check,Access,Act art. 33,2026-08,S. Lee,Check result,,Half-year check,Risk of records left after protection ends,
Y-16,Stack environment check,Preservation,Act art. 28 and rule,All year,M. Choi,Check log,,Daily log and monthly report,Risk of drift and mould,
Y-17,Annual holdings check,Preservation,Act art. 19(1),2026-06,M. Choi,Holdings check result,2,Shelf-by-shelf reconciliation,Risk that holdings cannot be located,
Y-18,Vital records duplication check,Preservation,Act art. 21,2026-05,M. Choi,Duplication list,2,Copies checked by media,Risk that only originals survive a disaster,
Y-19,Disaster preparedness drill,Preservation,Act art. 28,2026-04,M. Choi,Drill result,1,Improvements checked after drill,Risk of flood or fire in the stacks,
Y-20,Access rights review,Security,Act art. 19(1),2026-01,M. Choi,Access register,,Half-year rights review,Risk of leaver accounts remaining,
Y-21,Personal data in records check,Security,Personal Data Protection Act,2026-07,S. Lee,Check result,,Sample of 200 records,Risk of personal data exposure,
Y-22,Records training for all staff,Training,Act art. 30 and decree,2026-05,E. Han,Training result,1,Quiz after training,Risk of gap when the owner is absent,
Y-23,Internal records management check,Review,Act art. 19(8),2026-08,E. Han,Check result,,Quarterly internal check,Risk that findings are left unattended,
Y-24,Corrective action follow-up,Review,Act art. 19(9),2026-10,E. Han,Follow-up result,,Completion rate checked,Risk of the same finding repeating,
`;

export const SAMPLE_BAD_KO = BAD_KO;
export const SAMPLE_CLEAN_KO = CLEAN_KO;
export const SAMPLE_BAD_EN = BAD_EN;
export const SAMPLE_CLEAN_EN = CLEAN_EN;

export function sample(kind, lang = "ko") {
  const en = lang === "en";
  if (kind === "clean") return en ? CLEAN_EN : CLEAN_KO;
  return en ? BAD_EN : BAD_KO;
}
