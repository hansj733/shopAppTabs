import { BottomSheetModal, BottomSheetView } from '@gorhom/bottom-sheet';
import React, { forwardRef, useMemo } from 'react';
import { StyleSheet, Text } from 'react-native';

interface Props {
  groceryOptions: any[];
  onItemSelected: (item: string, categoryId: number) => void;
}

const BottomGrocerySheet = forwardRef<BottomSheetModal, Props>(
  ({ groceryOptions, onItemSelected }, ref) => {
    const snapPoints = useMemo(() => ['14%', '75%'], []);

    return (
      <BottomSheetModal ref={ref} snapPoints={snapPoints} enablePanDownToClose>
        <BottomSheetView style={styles.content}>
          <Text style={{ color: 'white' }}>Sheet Content</Text>
        </BottomSheetView>
      </BottomSheetModal>
    );
  }
);

export default BottomGrocerySheet;

const styles = StyleSheet.create({
  content: {
    flex: 1,
    padding: 16,
  },
});
