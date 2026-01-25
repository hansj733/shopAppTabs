import BottomGrocerySheet from '@/components/BottomGrocerySheet';
import { supabase } from '@/config/initSupabase';
import { useAuth } from '@/provider/AuthProvider';
import { BottomSheetModal } from '@gorhom/bottom-sheet';
import React, { useEffect, useRef, useState } from 'react';
import { Pressable, SectionList, StyleSheet, Text, View } from 'react-native';

const Page = () => {
  const [listItems, setListItems] = useState<any[]>([]);
  const { user } = useAuth();
  const [groceryOptions, setGroceryOptions] = useState<any[]>([
    'Banana',
    'Apple',
    'Oats',
    'Milk',
    'Eggs',
    'Bread',
    'Butter',
  ]);
  const sheetRef = useRef<BottomSheetModal>(null);

  useEffect(() => {
    const fetchData = async () => {
      let { data: categories } = await supabase
        .from('categories')
        .select('id, category');
      const { data: products } = await supabase
        .from('products')
        .select()
        .eq('historic', false);
      const { data: historic } = await supabase
        .from('products')
        .select()
        .eq('historic', true);

      if (historic) {
        const combinedHistoric = [
          ...historic.map((item: any) => item.name),
          ...groceryOptions,
        ];
        const uniqueHistoric = [...new Set(combinedHistoric)];
        console.log('🚀 ~ fetchData ~ uniqueHistoric:', uniqueHistoric);
        setGroceryOptions(uniqueHistoric);
      }

      if (products) {
        const grouped: any = categories?.map((category: any) => {
          const items = products.filter(
            (product: any) => product.category === category.id
          );
          return { ...category, data: items };
        });
        console.log('🚀 ~ fetchData ~ grouped:', grouped);
        setListItems(grouped);
      }
    };
    fetchData();
  }, []);

  return (
    <View style={styles.container}>
      <Pressable
        onPress={() => sheetRef.current?.present()}
        android_ripple={{ color: 'rgba(0,0,0,0.15)', borderless: false }}
        style={({ pressed }) => [
          styles.openButton,
          pressed && styles.openButtonPressed,
        ]}
      >
        <Text style={styles.openButtonText}>Open Bottom Sheet</Text>
      </Pressable>
      {listItems.length > 0 && (
        <SectionList
          stickySectionHeadersEnabled={false}
          renderSectionHeader={({ section: { category } }) => (
            <Text style={styles.sectionHeader}>{category}</Text>
          )}
          contentContainerStyle={{ paddingBottom: 150 }}
          sections={listItems}
        />
      )}

      <BottomGrocerySheet
        ref={sheetRef}
        groceryOptions={groceryOptions}
        onItemSelected={() => {}}
      />
    </View>
  );
};

export default Page;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#2a2a2a',
  },
  sectionHeader: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    marginHorizontal: 16,
    marginTop: 20,
  },
  openButton: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    backgroundColor: '#4ade80',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    zIndex: 999, // ⭐ 추가
    elevation: 20, // ⭐ Android에서 터치 살리는 핵심
  },
  openButtonPressed: {
    transform: [{ scale: 0.96 }],
    opacity: 0.85,
  },
  openButtonText: {
    fontWeight: '600',
  },
});
