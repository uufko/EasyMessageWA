import { StyleSheet } from "react-native";
import { UserDevice } from "../../metarials/userDevice";
import { Colors } from "../../metarials/colors";

export const Style = StyleSheet.create({
    viewStyle:{
        justifyContent:"center",
        justifyContent:"center",
        alignItems:"center",
    },
    textStyle:{
        fontSize:UserDevice.deviceHeight*.028,
        color:Colors.textColor,
        fontFamily:"bont"
    },
    lightTextStyle:{
        fontSize:UserDevice.deviceHeight*.028,
        color:Colors.lightTextColor,
        fontFamily:"bont"
    }
})