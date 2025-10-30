import React from 'react'
// eslint-disable-next-line @typescript-eslint/no-unused-vars
import { AnimatedGradientTextDemo } from './Animateddemo'
import { AnimatedShinyTextDemo } from './Animateddemo1'

export default function Space() {
    return (
        <div className='z-[-2] w-screen bg-[#000000] bg-[radial-gradient(#ffffff33_1px,#00091d_1px)] bg-[size:20px_20px] text-wrap text-center font-bold text-2xl text-white'>
            <div className='w-full flex flex-col items-center justify-center gap-4'>
                <AnimatedShinyTextDemo />
            </div>
            <div className='gap-4 text-center font-bold text-2xl text-wrap text-white flex items-center justify-center px-5'>
                Our space is a place where you can find all the magic UI components that we have created. We are constantly adding new components, so be sure to check back often!
            </div>
            {/* <div className="relative size-full bg-slate-950">
                <div className="absolute bottom-0 left-[-20%] right-0 top-[-10%] size-[500px] rounded-full bg-[radial-gradient(circle_farthest-side,rgba(255,0,182,.15),rgba(255,255,255,0))]" />
                <div className="absolute bottom-0 right-[-20%] top-[-10%] size-[500px] rounded-full bg-[radial-gradient(circle_farthest-side,rgba(255,0,182,.15),rgba(255,255,255,0))]" />
            </div> */}
            {/* <div className="absolute top-0 z-[-2] h-screen w-screen bg-[#000000] bg-[radial-gradient(#ffffff33_1px,#00091d_1px)] bg-[size:20px_20px]" /> */}
        </div>
    )
}
