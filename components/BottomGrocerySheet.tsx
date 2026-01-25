import BottomSheet from '@gorhom/bottom-sheet';
import React, { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';

interface Props {
  groceryOptions: any[];
  onItemSelected: (item: string, categoryId: number) => void;
}

const BottomGrocerySheet = () => {
  const snapPoints = useMemo(() => ['14%', '75%'], []);

  return (
    <BottomSheet index={0} snapPoints={snapPoints}>
      <View style={{ flex: 1 }}></View>
    </BottomSheet>
  );
};

export default BottomGrocerySheet;

const styles = StyleSheet.create({});
