import { FontAwesome5 } from "@expo/vector-icons";
import { Tabs } from "expo-router";
import * as React from "react";
import { Platform, StyleSheet, View } from "react-native";
import ScrollContextProvider from "../../src/providers/ScrollContextProvider";
import { useTheme, HeaderProvider } from "../../contexts";

export default function TabLayout() {
  const { colors } = useTheme();

  return (
    <HeaderProvider>
      <ScrollContextProvider>
        <View style={styles.container}>
          <Tabs
            screenOptions={({ route }: { route: any }) => ({
              headerShown: true, // Show default header temporarily 
              animation: "fade",
              tabBarStyle: {
                backgroundColor: colors.surface,
                borderTopColor: colors.border,
                height: Platform.OS === "ios" ? 85 : 65,
                paddingBottom: Platform.OS === "ios" ? 25 : 10,
                paddingTop: 10,
              },
              tabBarActiveTintColor: colors.primary,
              tabBarInactiveTintColor: colors.icon,
              tabBarLabelStyle: {
                fontSize: 12,
                fontWeight: "500",
              },
            })}
          >
          <Tabs.Screen
            name="index"
            options={{
              title: "Photo Editor",
              tabBarIcon: ({ color, size }: { color: string; size: number }) => (
                <FontAwesome5
                  name="image"
                  size={size || 20}
                  color={color}
                />
              ),
            }}
          />
        </Tabs>
        
        {/* Animated Header Overlay - Temporarily disabled */}
        {/*
        <AnimatedHeader
          title={currentRoute}
          headerLeft={null}
          backgroundColor={colors.headerBackground}
          titleColor={colors.text}
          enableBlur={true}
        />
        */}
        </View>
      </ScrollContextProvider>
    </HeaderProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
