import { SafeAreaView, Text, View } from "react-native"
import Svg, { Path } from "react-native-svg"
import IcFolder from '../../assets/icons/ic-folder.svg'

function FolderIcon({ size = 128, color = "#007AFF" }) {
    return (
        <IcFolder width={size} height={size} fill={color} />
    )
}

function FolderIcon2({ size = 200, color = "#FFBC4C" }) {
    return (
        <Svg height={size} width={size} >
            <Path
                d={`
                    M 0 40 
                    L 0 180 
                    Q 0 200, 20 200 
                    L 180 200
                    Q 200 200, 200 180
                    L 200 60
                    Q 200 50, 180 50
                    L 100 50
                    L 60 30
                    L 30 30
                    Q 0 30, 0 50
                    Z
                  `}
                fill={'#D3AF37'}
            />
            <Path
                d={`
                    M 0 80 
                    L 0 180 
                    Q 0 200, 20 200 
                    L 180 200
                    Q 200 200, 200 180
                    L 200 80
                    Q 200 60, 180 60
                    L 20 60
                    Q 0 60, 0 80
                    Z
                  `}
                fill={color}
            />
        </Svg>
    )
}

export default function HomeScreen() {
    return (
        <SafeAreaView style={{ flex: 1 }}>
            <View
                style={{
                    flex: 1,
                    alignItems: "center",
                    justifyContent: "center",
                }}
            >
                <FolderIcon />
                <FolderIcon2 />
                <Text style={{ marginTop: 16 }}>Home</Text>
            </View>
        </SafeAreaView>
    )
}
