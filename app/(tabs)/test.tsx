import React, { useRef, useState, useEffect, useCallback } from "react";
import { View, Text, FlatList, TouchableOpacity, Animated, LayoutAnimation, Platform, UIManager } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Swipeable from "react-native-gesture-handler/ReanimatedSwipeable";

type ItemType = number;

interface DeletedItem {
    item: ItemType;
    index: number;
}

if (
    Platform.OS === "android" &&
    UIManager.setLayoutAnimationEnabledExperimental
) {
    UIManager.setLayoutAnimationEnabledExperimental(true);
}

export default function Test() {
    const [data, setData] = useState<ItemType[]>(Array.from({ length: 100 }, (_, i) => i + 1));
    const [deleted, setDeleted] = useState<DeletedItem | null>(null);
    const [showSnackbar, setShowSnackbar] = useState(false);
    const [undoAnimKey, setUndoAnimKey] = useState<number | null>(null);
    const snackbarTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

    // For animating collapse/expand
    const [removedItemIndex, setRemovedItemIndex] = useState<number | null>(null);
    const [restoredItemIndex, setRestoredItemIndex] = useState<number | null>(null);

    // Animate collapse on delete
    const handleDelete = (item: ItemType, index: number) => {
        setDeleted({ item, index });
        setRemovedItemIndex(index);
        LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
        setData((prev) => prev.filter((_, i) => i !== index));
        setShowSnackbar(true);

        if (snackbarTimeout.current) clearTimeout(snackbarTimeout.current);
        snackbarTimeout.current = setTimeout(() => {
            setShowSnackbar(false);
            setDeleted(null);
            setRemovedItemIndex(null);
        }, 3500);
    };

    // Animate expand on undo
    const handleUndo = () => {
        if (deleted) {
            setRestoredItemIndex(deleted.index);
            LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
            setData((prev) => {
                const newArr = [...prev];
                newArr.splice(deleted.index, 0, deleted.item);
                return newArr;
            });
            setUndoAnimKey(Date.now()); // force re-render for animation
        }
        setShowSnackbar(false);
        setDeleted(null);
        setRemovedItemIndex(null);
        if (snackbarTimeout.current) clearTimeout(snackbarTimeout.current);
    };

    // Reset restoredItemIndex after animation
    useEffect(() => {
        if (restoredItemIndex !== null) {
            const timeout = setTimeout(() => setRestoredItemIndex(null), 400);
            return () => clearTimeout(timeout);
        }
    }, [restoredItemIndex]);

    return (
        <SafeAreaView style={{ flex: 1, paddingBottom: 30, }}>
            <View style={{ flex: 1, paddingVertical: 24, backgroundColor: "#fff" }}>
                <FlatList
                    data={data}
                    keyExtractor={(item) => item.toString()}
                    renderItem={({ item, index }) => (
                        <AnimatedListItem
                            key={item}
                            item={item}
                            index={index}
                            onDelete={handleDelete}
                            // Animate expand if this is the restored item
                            expand={restoredItemIndex === index}
                        />
                    )}
                    extraData={undoAnimKey}
                />
                {showSnackbar && deleted && (
                    <UndoSnackbar onUndo={handleUndo} />
                )}
            </View>
        </SafeAreaView>
    );
}

function AnimatedListItem({
    item,
    index,
    onDelete,
    expand,
}: {
    item: ItemType;
    index: number;
    onDelete: (item: ItemType, index: number) => void;
    expand?: boolean;
}) {
    const swipeableRef = useRef<any>(null);
    const heightAnim = useRef(new Animated.Value(expand ? 0 : 100)).current;
    const opacityAnim = useRef(new Animated.Value(expand ? 0 : 1)).current;
    const [hasExpanded, setHasExpanded] = useState(false);

    // Animate expand on mount if expand is true
    useEffect(() => {
        if (expand && !hasExpanded) {
            Animated.parallel([
                Animated.timing(heightAnim, {
                    toValue: 100,
                    duration: 300,
                    useNativeDriver: false,
                }),
                Animated.timing(opacityAnim, {
                    toValue: 1,
                    duration: 200,
                    useNativeDriver: false,
                }),
            ]).start(() => setHasExpanded(true));
        }
    }, [expand, hasExpanded, heightAnim, opacityAnim]);

    const renderRightActions = () => (
        <View
            style={{
                backgroundColor: "#ff3b30",
                justifyContent: "center",
                alignItems: "flex-end",
                flex: 1,
                height: 100,
                paddingHorizontal: 24,
            }}
        >
            <Text style={{ color: "#fff", fontWeight: "bold" }}>Delete</Text>
        </View>
    );

    // Animate collapse on delete
    const handleSwipeableOpen = () => {
        Animated.parallel([
            Animated.timing(heightAnim, {
                toValue: 0,
                duration: 400,
                useNativeDriver: false,
            }),
            Animated.timing(opacityAnim, {
                toValue: 0,
                duration: 300,
                useNativeDriver: false,
            }),
        ]).start(() => {
            onDelete(item, index);
            swipeableRef.current?.close?.();
        });
    };

    return (
        <Animated.View
            style={{
                height: heightAnim,
                opacity: opacityAnim,
                overflow: "hidden",
            }}
        >
            <Swipeable
                ref={swipeableRef}
                renderRightActions={renderRightActions}
                overshootRight={false}
                overshootLeft={false}
                friction={1.2}
                dragOffsetFromRightEdge={20}
                onSwipeableOpen={handleSwipeableOpen}
            >
                <View
                    style={{
                        paddingVertical: 12,
                        alignItems: "center",
                        borderBottomWidth: 1,
                        borderBottomColor: "#eee",
                        height: 100,
                        alignContent: "center",
                        justifyContent: "center",
                        backgroundColor: "#fff",
                    }}
                >
                    <Text style={{ fontSize: 18 }}>{item}</Text>
                </View>
            </Swipeable>
        </Animated.View>
    );
}

function UndoSnackbar({ onUndo }: { onUndo: () => void }) {
    const fadeAnim = useRef(new Animated.Value(0)).current;

    React.useEffect(() => {
        Animated.timing(fadeAnim, {
            toValue: 1,
            duration: 200,
            useNativeDriver: true,
        }).start();
        return () => {
            Animated.timing(fadeAnim, {
                toValue: 0,
                duration: 200,
                useNativeDriver: true,
            }).start();
        };
    }, []);

    return (
        <Animated.View
            style={{
                position: "absolute",
                left: 16,
                right: 16,
                bottom: 32,
                backgroundColor: "#323232",
                borderRadius: 8,
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
                paddingHorizontal: 20,
                paddingVertical: 14,
                elevation: 4,
                shadowColor: "#000",
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.2,
                shadowRadius: 4,
                opacity: fadeAnim,
            }}
        >
            <Text style={{ color: "#fff", fontSize: 16 }}>Item deleted</Text>
            <TouchableOpacity onPress={onUndo}>
                <Text style={{ color: "black", fontWeight: "bold", fontSize: 16, marginLeft: 24, backgroundColor: "white", height: 50, width: 50, textAlign: "center" }}>UNDO</Text>
            </TouchableOpacity>
        </Animated.View>
    );
}
