import { MONTHS } from './constant';
import GridView from './GridView';
import { getTaipeiToday } from '@/utils';

type MonthViewProps = {
  goToPreviousYear: () => void;
  goToNextYear: () => void;
  headerText: string;
  handleYearMonthClick: () => void;
  selectMonth: (month: number) => void;
};

const MonthView = ({
  goToPreviousYear,
  goToNextYear,
  headerText,
  handleYearMonthClick,
  selectMonth,
}: MonthViewProps) => {
  return (
    <GridView
      goToPrevious={goToPreviousYear}
      goToNext={goToNextYear}
      headerText={headerText}
      handleYearMonthClick={handleYearMonthClick}
      gridLabel="選擇月份"
      items={MONTHS.map((month, index) => ({
        key: index,
        text: month,
        ariaLabel: month,
        isSelected: index === getTaipeiToday().getMonth(),
        onSelect: () => selectMonth(index),
      }))}
    />
  );
};

export default MonthView;
