import GridView from './GridView';
import { getTaipeiToday } from '@/utils';

type YearViewProps = {
  goToPreviousYearList: () => void;
  goToNextYearList: () => void;
  headerText: string;
  handleYearMonthClick: () => void;
  selectYear: (year: number) => void;
  currentDate: Date;
};

const YearView = ({
  goToPreviousYearList,
  goToNextYearList,
  headerText,
  handleYearMonthClick,
  selectYear,
  currentDate,
}: YearViewProps) => {
  return (
    <GridView
      goToPrevious={goToPreviousYearList}
      goToNext={goToNextYearList}
      headerText={headerText}
      handleYearMonthClick={handleYearMonthClick}
      gridLabel="選擇年份"
      items={Array.from({ length: 12 }, (_, i) => {
        const year = currentDate.getFullYear() - 6 + i;
        return {
          key: year,
          text: year,
          ariaLabel: `${year}年`,
          isSelected: year === getTaipeiToday().getFullYear(),
          onSelect: () => selectYear(year),
        };
      })}
    />
  );
};

export default YearView;
