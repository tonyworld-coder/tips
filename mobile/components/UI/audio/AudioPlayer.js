import React, { useRef, useEffect, forwardRef, useImperativeHandle, useState } from 'react';
import { Audio } from 'expo-av';

const AudioPlayer = forwardRef(({ soundFile }, ref) => {
    const soundRef = useRef(null);
    const [isLoaded, setIsLoaded] = useState(false);

    // Load and prepare the sound
    const loadSound = async () => {
        if (soundRef.current) {
            await soundRef.current.unloadAsync(); // Unload any existing sound
        }

        if (soundFile) {
            // Create a new sound instance
            const { sound } = await Audio.Sound.createAsync(soundFile);
            soundRef.current = sound;
            setIsLoaded(true); // Update the loading state
        } else {
            setIsLoaded(false); // Reset loaded state if no soundFile
        }
    };

    // Load sound whenever soundFile changes
    useEffect(() => {
        loadSound();

        // Cleanup function to unload the sound when the component unmounts
        return () => {
            if (soundRef.current) {
                soundRef.current.unloadAsync();
            }
        };
    }, [soundFile]);

    useImperativeHandle(ref, () => ({
        playSound: async () => {
            if (isLoaded && soundRef.current) {
                await soundRef.current.playAsync(); // Play the sound
            }
        },
        playLoadedSound: async () => {
            // Ensure the sound is loaded before playing
            if (isLoaded && soundRef.current) {
                await soundRef.current.playAsync();
            }
        },
        pauseSound: async () => {
            if (soundRef.current) {
                await soundRef.current.pauseAsync();
            }
        },
        stopSound: async () => {
            if (soundRef.current) {
                await soundRef.current.stopAsync();
            }
        },
        unloadSound: async () => {  
            if (soundRef.current) {
                await soundRef.current.unloadAsync(); 
                setIsLoaded(false); // Reset loaded state
            }
        },
        setLooping: async (isLooping) => {
            if (soundRef.current) {
                await soundRef.current.setIsLoopingAsync(isLooping);
            }
        },
        setVolume: async (volume) => {
            if (soundRef.current) {
                await soundRef.current.setVolumeAsync(volume);
            }
        },
    }));

    return null; // This component does not render anything
});

export default AudioPlayer;








