import { css } from '@/styled-system/css';
import Link from 'next/link';

const pageContainer = css({
  minHeight: '100vh',
  background: 'color.background.primary',
});

const mainContainer = css({
  maxWidth: '800px',
  margin: '0 auto',
  paddingTop: '25',
  paddingX: '4',
  paddingBottom: '16',
  '@media (min-width: 768px)': {
    paddingX: '6',
  },
});

const pageHeader = css({
  marginBottom: '10',
  '& h1': {
    textStyle: 'h1',
    color: 'color.text.primary',
    margin: '0 0 12px 0',
  },
  '& p': {
    textStyle: 'body',
    color: 'color.text.secondary',
    lineHeight: '1.8',
    margin: '0 0 8px 0',
  },
});

const divider = css({
  border: 'none',
  borderTop: '1px solid',
  borderTopColor: 'color.border.light',
  margin: '8 0',
});

const section = css({
  marginBottom: '10',
});

const sectionTitle = css({
  textStyle: 'h2',
  color: 'color.text.primary',
  margin: '0 0 16px 0',
});

const paragraph = css({
  textStyle: 'body',
  color: 'color.text.secondary',
  lineHeight: '1.8',
  margin: '0 0 12px 0',
});

const orderedList = css({
  listStyleType: 'decimal',
  paddingLeft: '6',
  margin: '0 0 12px 0',
  '& li': {
    textStyle: 'body',
    color: 'color.text.secondary',
    lineHeight: '1.8',
    marginBottom: '8px',
    display: 'list-item',
  },
});

const link = css({
  color: 'color.text.primary',
  textDecoration: 'underline',
  '&:hover': {
    opacity: 0.7,
  },
});

const lastModified = css({
  textStyle: 'bodySmall',
  color: 'color.text.tertiary',
  marginTop: '10',
});

export default function TermsPage() {
  return (
    <div className={pageContainer}>
      <main id="main-content" className={mainContainer}>
        <div className={pageHeader}>
          <h1>用戶使用協議</h1>
          <p>
            本用戶使用協議（本「協議」）是 STELLAR 團隊據以營運 STELLAR
            網站、生日應援地圖及場地資訊服務的基本約款，規範 STELLAR 團隊與用戶的關係。
          </p>
          <p>
            使用、瀏覽、註冊或投稿前，請您先完整閱讀並確認您同意本協議的全部內容；如有任何不同意之處，請勿使用
            STELLAR 服務。當您使用 STELLAR
            服務、完成會員註冊或送出投稿時，即代表您已瞭解且同意遵守本協議。
          </p>
          <p>
            個人資料保護相關事項，請參閱{' '}
            <Link href="/privacy" className={link}>
              隱私權政策
            </Link>
            。
          </p>
        </div>

        <hr className={divider} />

        <div className={section}>
          <h2 className={sectionTitle}>1. 註冊和帳號使用</h2>
          <p className={paragraph}>就 STELLAR 會員帳戶之註冊及使用事宜，您聲明及保證以下事項：</p>
          <ol className={orderedList}>
            <li>
              如果您是未滿十八歲之未成年人或依中華民國法令須事先得第三人同意始得行使權利或負擔義務者，則您必須取得父母、監護人或該第三人同意後，才可以註冊為會員及使用
              STELLAR
              服務。當您完成註冊或開始使用服務時，即視為您的父母、監護人或該第三人已經充分審閱、了解及同意本協議條款，並同意您註冊成為會員及使用服務。
            </li>
            <li>
              您同意使用服務之所有內容包括意思表示等，皆以電子文件做為表示方式，且 STELLAR
              對您的所有通知皆以電子郵件或其他電子方式為之。
            </li>
            <li>您並非為其他人註冊帳號。</li>
            <li>您並未也不會註冊兩個以上的個人帳號。</li>
            <li>如果您的帳號遭停權，您不會註冊另一個帳號。</li>
            <li>
              您理解並同意，任何以您的帳號於 STELLAR
              服務中所為行為，均視為您本人或經您授權所為，您可能因此必須負擔相應的法律責任，因此您不會讓其他人透過您的帳號使用
              STELLAR 服務，亦不會將您的帳號密碼透露與他人知悉。
            </li>
            <li>
              您理解並同意，STELLAR 為一開放性社群平台，一般使用者均可自由閱覽 STELLAR
              的所有公開頁面，STELLAR
              無法防止第三人將用戶內容（定義請見下方）與您聯想在一起，因此您投稿應援活動、場地或發佈資訊時，均應注意您所揭露的資訊可能導致陌生人或您的親友足以辨識您的真實身份，而可能對您的現實生活產生影響。
            </li>
          </ol>
        </div>

        <hr className={divider} />

        <div className={section}>
          <h2 className={sectionTitle}>2. 用戶內容授權</h2>
          <p className={paragraph}>
            就您利用 STELLAR
            服務發佈或提交之文章、應援活動、場地資料、圖片、社群帳號、聯絡連結及其他內容（以下合稱為「用戶內容」），您得依法享有相關智慧財產權。惟就上述用戶內容及相關智慧財產權，您同意以下事項：
          </p>
          <ol className={orderedList}>
            <li>
              您給予 STELLAR
              永久、非專屬、可轉讓、可轉授權、免權利金的授權，授權地區為全世界，STELLAR
              依據上述授權，可以重製或其他方式利用用戶內容之全部或一部。您茲此聲明並保證您就用戶內容及其發佈擁有一切必要的權利或授權，足以有效賦予
              STELLAR 前述之授權。
            </li>
            <li>
              STELLAR 保留拒絕接受、張貼、顯示或傳輸用戶內容的權利，並有權依據站規或其他 STELLAR
              用以管理用戶行為及用戶內容之規定（以下合稱為「刪文規則」）逕行刪除您發佈的用戶內容。
            </li>
            <li>
              就上述經刪除之用戶內容，STELLAR 有權且可能已留存備份，但 STELLAR
              並無備份之義務。就您因用戶內容未儲存或刪除所生之一切風險或損失，您應自行採取防護措施，STELLAR
              概不負責，亦無義務將 STELLAR 內部留存之備份或檔案（縱有）提供給您。
            </li>
            <li>
              STELLAR
              團隊得基於推廣應援文化之目的，主動向活動主辦方或合作店家（以下合稱「內容來源方」）徵得授權後，代為將相關應援活動或場地資訊投稿至平台。STELLAR
              團隊進行前項代理投稿前，應事先取得內容來源方之明示同意（包括但不限於透過社群媒體私訊、電子郵件或其他書面或電子方式為之）。代理投稿之內容以內容來源方所提供或公開揭露之資訊為準，如相關資訊有誤，內容來源方應自行承擔相應責任。
            </li>
          </ol>
        </div>

        <hr className={divider} />

        <div className={section}>
          <h2 className={sectionTitle}>3. 用戶內容限制</h2>
          <p className={paragraph}>您於 STELLAR 發佈的用戶內容不得包含下述資訊：</p>
          <ol className={orderedList}>
            <li>違反 STELLAR 站規、投稿規範或刪文規則中禁止之內容。</li>
            <li>
              與生咖活動或場地相關之虛偽、錯誤、過時且足以誤導他人的資訊（包含但不限於活動時間、地點、費用、購買方式、應援規則、場地地址、容納人數及聯絡方式）。
            </li>
            <li>
              未經當事人同意公開足以識別特定個人的資訊（包含但不限於姓名、電話、社群帳號、電子郵件、住址、身分證字號）。
            </li>
            <li>侵害他人智慧財產權、肖像權、隱私權、名譽權或其他權利之內容。</li>
            <li>
              涉及詐騙、惡意導流、釣魚連結、假票券交易、未經揭露之商業廣告或其他足以危害用戶財產與資訊安全之內容。
            </li>
            <li>涉及騷擾、霸凌、仇恨、歧視、恐嚇、暴力鼓吹或其他違反公共秩序善良風俗之內容。</li>
            <li>兒童或少年為性交、猥褻行為之圖畫、照片、影片或其他相類物品。</li>
            <li>足以引誘、媒介、暗示或其他促使人為性交易之訊息。</li>
            <li>
              足以引誘、媒介、暗示或其他使兒童或少年有遭受
              <a
                href="https://law.moj.gov.tw/LawClass/LawAll.aspx?PCode=D0050023"
                target="_blank"
                rel="noopener noreferrer"
                className={link}
              >
                兒童及少年性剝削防制條例
              </a>
              第 2 條第 1 項第 1 款至第 3 款之虞之訊息。
            </li>
            <li>與兒童或青少年涉刑事案件相關，且記載相關當事人姓名或其他足以識別其身分之資訊。</li>
            <li>違反本協議或鼓吹他人違反本協議之內容。</li>
            <li>違反法律強制或禁止規定之內容。</li>
            <li>其他 STELLAR 認為應刪除，並已通知您刪除之內容。</li>
          </ol>
        </div>

        <hr className={divider} />

        <div className={section}>
          <h2 className={sectionTitle}>4. 用戶行為限制</h2>
          <p className={paragraph}>您同意不得為下列行為：</p>
          <ol className={orderedList}>
            <li>以自動化登入及操作方式蒐集 STELLAR 其他用戶的用戶內容。</li>
            <li>
              利用 STELLAR 服務，以違反個人資料保護法之方式蒐集、處理及利用 STELLAR
              其他用戶的個人資料。
            </li>
            <li>
              散播電腦病毒或惡意程式，藉由網路流量或傳輸量癱瘓 STELLAR
              網站或服務或造成系統過大負荷，或任何可能或足以干擾、中斷或影響 STELLAR
              服務正常提供之行為。
            </li>
            <li>蒐集 STELLAR 其他用戶之帳號、密碼或其他帳戶資訊，或使用其他用戶之帳號登入。</li>
            <li>
              非經 STELLAR 事前書面同意，擅自使用或複製 STELLAR
              的商標或其他智慧財產權，或移除、遮掩或變動 STELLAR 商標或智慧財產權之標示或其聲明。
            </li>
            <li>
              將您註冊之服務帳號、STELLAR
              服務或其使用權限之任何部分，出售、出借、贈與、轉讓或提供給他人使用或與他人共用。
            </li>
            <li>
              破解或以各種方式繞過任何 STELLAR
              用來防止或限制全部或部分使用服務的措施，或以解碼、破譯、反編譯、逆向工程或其他方式，試圖獲得任何
              STELLAR 服務、其網站或相關程式之原始碼或程式碼。
            </li>
            <li>發布違反前述第三條之用戶內容。</li>
            <li>
              任何涉及騷擾、猥褻、威脅、詐欺、霸凌、侵害 STELLAR 及他人權益或濫用 STELLAR
              服務之行為。
            </li>
            <li>
              任何違反法令、本協議、公共秩序或善良風俗之行為，或其他經 STELLAR 通知您停止之行為。
            </li>
          </ol>
        </div>

        <hr className={divider} />

        <div className={section}>
          <h2 className={sectionTitle}>5. 檢舉及申訴</h2>
          <p className={paragraph}>您同意 STELLAR 可以針對用戶違反本協議之行為，按下述機制處置：</p>
          <ol className={orderedList}>
            <li>
              如有任何人依據檢舉機制（包括但不限於私訊、寄信）向 STELLAR
              檢舉您的用戶內容違反本協議或刪文規則等規定，STELLAR 在收到前述檢舉後，得依據 STELLAR
              之裁量進行審查，並於確定違反規定後，依相關規則之規定直接刪除您的用戶內容，或依情節暫時停權或永久停權。
            </li>
            <li>
              如有任何人依據申訴機制向 STELLAR 申訴您的用戶內容侵害其個人權利，STELLAR
              不需經您的同意，即得先行將您的用戶內容取下，待您與權利人之間的紛爭解決，STELLAR
              始能回復您的用戶內容。
            </li>
            <li>
              如您認為 STELLAR 上的內容（包括活動海報、圖片及說明文字）侵害您的著作權，請寄信至{' '}
              <a href="mailto:stellar.taiwan.2025@gmail.com" className={link}>
                stellar.taiwan.2025@gmail.com
              </a>
              ，並提供：（1）您的姓名及聯絡方式；（2）被侵害之著作，以及您為著作權人或經其授權之說明；（3）涉嫌侵權內容於
              STELLAR 之網址；（4）聲明上述內容均屬真實。STELLAR
              收到完整通知後，將先行移除該內容或使其無法被存取，並通知投稿者。
            </li>
            <li>
              投稿者如認為內容係遭誤移除（例如已取得主辦方或繪師授權），得檢具說明及相關證明回覆
              STELLAR，STELLAR
              將轉知原通知人；原通知人未於轉知後十個工作日內提出已就該內容提起訴訟之證明者，STELLAR
              得回復該內容。
            </li>
          </ol>
        </div>

        <hr className={divider} />

        <div className={section}>
          <h2 className={sectionTitle}>6. 行動裝置</h2>
          <ol className={orderedList}>
            <li>STELLAR 透過網頁提供 STELLAR 服務，本協議適用於所有用戶。</li>
            <li>
              您同意您的用戶內容、STELLAR 帳戶資料及所有您使用 STELLAR
              服務時建立、輸入、呈現、提交或以任何方式提供的資訊，在所有用戶使用的所有平台上同步；STELLAR
              為進行前述平台同步，得存取、重製（一部或全部）、公開傳輸、公開播送、公開口述、公開展示、改作、散布、處理及／或以其他方式利用前述內容、資料及資訊。
            </li>
          </ol>
        </div>

        <hr className={divider} />

        <div className={section}>
          <h2 className={sectionTitle}>7. 修訂</h2>
          <ol className={orderedList}>
            <li>
              STELLAR 保留未來隨時修訂本協議及相關 STELLAR 規則之權利，而無須另行通知您。STELLAR
              得以網頁公告或電子郵件或其他電子方式將前述修訂內容公開、公告或通知各會員。
            </li>
            <li>
              您有義務經常檢視本協議及相關 STELLAR
              規則之修（增）訂，如您在上述修訂生效以後，仍繼續使用 STELLAR
              服務，視為您接受上述（增）修訂。
            </li>
          </ol>
        </div>

        <hr className={divider} />

        <div className={section}>
          <h2 className={sectionTitle}>8. 聲明及免責及賠償</h2>
          <ol className={orderedList}>
            <li>
              如有任何第三人因您利用 STELLAR 服務之行為或因您發佈之用戶內容而向 STELLAR
              團隊求償，您必須負責賠償並保障 STELLAR
              團隊免受一切相關損害、損失和費用（包括法律服務費用和其他成本）。
            </li>
            <li>
              STELLAR 是一個網路平台，雖然 STELLAR
              會盡商業上合理努力，依據用戶使用協議、刪文規則及其他 STELLAR
              規則管理用戶行為及用戶內容，但您瞭解 STELLAR 無法完全免除您在 STELLAR
              上遇到其他用戶或任何第三人侵害您權利的情形，您知悉並同意在任何情況下，STELLAR
              均不為任何用戶公開或私下發佈、傳輸、寄送或進行之用戶內容、訊息或任何行為負責，亦不對前述用戶內容或訊息之正確性、完整性或內容品質為任何保證。所有因前述用戶內容或行為所生之損害，包含但不限於任何傳輸錯誤或遺漏，以及經由前述內容所衍生之任何損失等，均由您自行承擔，且
              STELLAR 團隊無須為上述情形負責。
            </li>
            <li>
              STELLAR
              提供的場地資訊僅供查詢與聯繫參考，不代表推薦、認證或保證。場地檔期、容納人數、交通資訊、聯絡方式及平台收錄的過往活動紀錄可能不完整或隨時變動，您應於預約或前往前直接向場地確認。
            </li>
            <li>
              STELLAR
              並非場地預約、租借或其他交易的當事人、代理人或居間者。您透過外部網站、社群平台或通訊服務與場地進行的聯繫或交易，應適用該第三方的條款與隱私權政策，相關權利義務及風險由您與該第三方自行處理。
            </li>
            <li>
              STELLAR 服務是以「現狀」以及「目前可得」狀態提供。除本協議明示規定者外，STELLAR
              均不對服務做出任何明示或默示的保證，亦不保證服務的安全性、不保證您隨時隨地均可獲得服務、不保證服務中任何缺陷或錯誤都將得到更正，也不保證您使用服務的結果將滿足您的需求。您因使用服務所生之一切利益或損失，均由您自行承擔。您瞭解
              STELLAR
              服務或有因系統故障而遲延、中斷情形，或可能造成您使用不便或資料喪失、錯誤、遭人篡改或其他損失等情形，STELLAR
              將盡商業上合理努力修復系統，但您於使用時應自行採取防護措施，STELLAR 對因使用或無法使用
              STELLAR 服務所生之一切損害不負賠償責任，您亦同意不就上述事件對 STELLAR 為任何請求。
            </li>
            <li>
              您應自行負責保管及維護 STELLAR
              服務帳戶及密碼的機密性，並為您服務帳戶下的所有活動及發表的用戶內容負責。當您密碼或帳戶有遭他人冒用、盜用或其他未經授權使用，或有任何安全性漏洞時，您同意立即通知
              STELLAR。若因您無法提供正確資訊、未能保守前述帳戶及密碼機密性或未能及時通知
              STELLAR，而遭受任何損害，您應自行承擔，STELLAR 概不負責。
            </li>
          </ol>
        </div>

        <hr className={divider} />

        <div className={section}>
          <h2 className={sectionTitle}>9. 終止</h2>
          <ol className={orderedList}>
            <li>
              STELLAR
              有權基於任何原因（例如您違反本協議、日後如有收取費用而您無法及時支付費用或帳戶有一段時間沒有任何活動等）隨時終止本協議，停止向您提供全部或部分
              STELLAR
              服務或終止您的帳戶。終止後，您的帳戶將會關閉，而且您不得再以該帳戶存取、使用或取回
              STELLAR 服務或該帳戶中的任何檔案或內容。
            </li>
            <li>
              您可以隨時申請刪除您的帳號；當您申請刪除您的帳號時，視為您已向 STELLAR
              團隊通知終止本協議。
            </li>
            <li>
              無論本協議因何原因終止，本協議第 2 條及第 8 至 10
              條，以及《隱私權政策》之條款於終止後仍有效力。
            </li>
          </ol>
        </div>

        <hr className={divider} />

        <div className={section}>
          <h2 className={sectionTitle}>10. 準據法及管轄法院</h2>
          <ol className={orderedList}>
            <li>本協議的準據法為中華民國法律。</li>
            <li>
              雙方就本協議之爭議或歧見，應儘先誠意協商解決，如無法於合理期間內達成協議，雙方同意專屬由臺灣台北地方法院為第一審管轄法院。
            </li>
          </ol>
        </div>

        <hr className={divider} />

        <div className={section}>
          <h2 className={sectionTitle}>11. 其他</h2>
          <ol className={orderedList}>
            <li>本協議各條文之標題僅係為閱讀方便而使用，並不影響本協議之內容及解釋。</li>
            <li>
              本協議為 STELLAR 與您之間就使用 STELLAR
              服務有關事項之完整協議，並取代先前一切書面或口頭合意。
            </li>
            <li>
              本協議中之任何規定於任何管轄地區被視為無效、違法、或無法強制執行時，僅該部分為無效、違法或無法強制執行，不影響其他條款之效力、合法性或強制性；且該規定於任何管轄地區之無效、違法或無法強制執行時，不影響其於其他管轄地區之效力、合法性或強制性或使之為無效。
            </li>
            <li>非經 STELLAR 事前書面同意，您不得轉讓本協議書之權利義務與任何第三人。</li>
            <li>本協議並非第三人利益契約，並未賦予任何第三人權利或利益。</li>
          </ol>
        </div>

        <p className={lastModified}>
          最後修改日期：2026 年 12 月 2 日
          <br />
          修訂摘要：新增著作權侵害通知及回復流程。
        </p>
      </main>
    </div>
  );
}
