import { StyleSheet } from "react-native";
import { UserDevice } from "../../metarials/userDevice";


export const Style = StyleSheet.create({
    viewStyle:{
        flexDirection:"row", 
            justifyContent:"space-between",
            height:UserDevice.deviceHeight*.05,
            width:UserDevice.deviceWidht*.9,
            alignItems:"center"
    }
})