import NavigationHeader from './NavigationHeader';
import { yearMonthButton, yearMonthGrid } from '@/components/DatePicker/pickerStyles';

export type GridItem = {
  key: string | number;
  text: string | number;
  ariaLabel: string;
  isSelected: boolean;
  onSelect: () => void;
};

type GridViewProps = {
  goToPrevious: () => void;
  goToNext: () => void;
  headerText: string;
  handleYearMonthClick: () => void;
  gridLabel: string;
  items: GridItem[];
};

const GridView = ({
  goToPrevious,
  goToNext,
  headerText,
  handleYearMonthClick,
  gridLabel,
  items,
}: GridViewProps) => {
  return (
    <>
      <NavigationHeader
        goToPrevious={goToPrevious}
        goToNext={goToNext}
        headerText={headerText}
        isPreviousDisabled={false}
        isNextDisabled={false}
        handleHeaderTextClick={handleYearMonthClick}
      />

      <div className={yearMonthGrid} role="listbox" aria-label={gridLabel}>
        {items.map((item) => (
          <button
            key={item.key}
            type="button"
            role="option"
            className={yearMonthButton({
              isSelected: item.isSelected,
            })}
            onClick={item.onSelect}
            aria-selected={item.isSelected}
            aria-label={item.ariaLabel}
          >
            {item.text}
          </button>
        ))}
      </div>
    </>
  );
};

export default GridView;
