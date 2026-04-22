import React from 'react';
import {
    FlatList,
    RefreshControl,
    StatusBar,
    StyleSheet,
    Text,
    View,
    Image,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { AppHeader } from '../../components/ui/AppHeader';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppButton } from '../../components/ui/AppButton';
import { useAuth } from '../../context/AuthContext';

const MOCK_EMPLOYEES = [
    { id: '1', name: 'John Doe', role: 'Manager', avatar: 'https://i.pravatar.cc/150?u=1' },
    { id: '2', name: 'Jane Smith', role: 'Sales Executive', avatar: 'https://i.pravatar.cc/150?u=2' },
    { id: '3', name: 'Mike Ross', role: 'Staff', avatar: 'https://i.pravatar.cc/150?u=3' },
];

export default function EmployeeManagementScreen() {
    const insets = useSafeAreaInsets();
    const { refreshAllData } = useAuth();
    const [refreshing, setRefreshing] = React.useState(false);

    const handleRefresh = async () => {
        setRefreshing(true);
        // In a real app, we'd fetch employees here. 
        // For now we just refresh global data to simulate activity.
        await refreshAllData();
        setRefreshing(false);
    };
    return (
        <View style={styles.container}>
            <StatusBar barStyle="dark-content" />
            <AppHeader title="Manage Employees" />

            <FlatList
                data={MOCK_EMPLOYEES}
                keyExtractor={(item) => item.id}
                contentContainerStyle={styles.listContent}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor="#DC2626" />
                }
                renderItem={({ item }) => (
                    <View style={styles.employeeCard}>
                        <Image source={{ uri: item.avatar }} style={styles.avatar} />
                        <View style={styles.info}>
                            <Text style={styles.name}>{item.name}</Text>
                            <Text style={styles.role}>{item.role}</Text>
                        </View>
                        <View style={styles.actions}>
                            <MaterialIcons name="more-vert" size={24} color="#6B7280" />
                        </View>
                    </View>
                )}
                ListFooterComponent={
                    <View>
                        <AppButton
                            label="Add New Employee"
                            variant="outline"
                            size="small"
                            style={styles.addBtn}
                            onPress={() => { }}
                        />
                        <View style={{ height: Math.max(24, insets.bottom + 10) }} />
                    </View>
                }
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F3F4F6',
    },
    listContent: {
        padding: 16,
    },
    employeeCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FFFFFF',
        borderRadius: 16,
        padding: 12,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: '#E5E7EB',
    },
    avatar: {
        width: 48,
        height: 48,
        borderRadius: 24,
        marginRight: 12,
    },
    info: {
        flex: 1,
    },
    name: {
        fontSize: 16,
        fontWeight: '700',
        color: '#111827',
    },
    role: {
        fontSize: 13,
        color: '#6B7280',
        marginTop: 2,
    },
    actions: {
        padding: 4,
    },
    addBtn: {
        marginTop: 8,
        borderColor: '#DC2626',
    },
});
