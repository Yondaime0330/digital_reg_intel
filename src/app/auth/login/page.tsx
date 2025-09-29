import { Suspense } from "react";
import Login from "components/auth/Login"

export default function(){
    return <Suspense>
        <Login />
    </Suspense>
}