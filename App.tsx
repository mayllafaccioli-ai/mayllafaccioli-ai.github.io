
import React, { useState, useCallback, useMemo } from 'react';
import type { AppStep, CommercialStyle, FilmingStyle, GeneratedScript } from './types';
import { generateScript } from './services/geminiService';
import { ImageUploader } from './components/ImageUploader';
import { ConfirmationDialog } from './components/ConfirmationDialog';
import { OptionSelector } from './components/OptionSelector';
import { LoadingScreen } from './components/LoadingScreen';
import { ResultsDisplay } from './components/ResultsDisplay';
import { StepIndicator } from './components/StepIndicator';

const App: React.FC = () => {
    const [step, setStep] = useState<AppStep>('upload_product');
    const [productImage, setProductImage] = useState<File | null>(null);
    const [influencerImage, setInfluencerImage] = useState<File | null>(null);
    const [productImagePreview, setProductImagePreview] = useState<string | null>(null);
    const [influencerImagePreview, setInfluencerImagePreview] = useState<string | null>(null);
    const [commercialStyle, setCommercialStyle] = useState<CommercialStyle | null>(null);
    const [filmingStyle, setFilmingStyle] = useState<FilmingStyle | null>(null);
    const [generatedScript, setGeneratedScript] = useState<GeneratedScript | null>(null);
    const [error, setError] = useState<string | null>(null);

    const isLoading = useMemo(() => step === 'generating', [step]);

    const handleProductImageUpload = (file: File) => {
        setProductImage(file);
        setProductImagePreview(URL.createObjectURL(file));
        setStep('confirm_product');
    };

    const handleInfluencerImageUpload = (file: File) => {
        setInfluencerImage(file);
        setInfluencerImagePreview(URL.createObjectURL(file));
        setStep('confirm_influencer');
    };

    const handleReset = () => {
        setStep('upload_product');
        setProductImage(null);
        setInfluencerImage(null);
        setProductImagePreview(null);
        setInfluencerImagePreview(null);
        setCommercialStyle(null);
        setFilmingStyle(null);
        setGeneratedScript(null);
        setError(null);
    };

    const handleGeneration = useCallback(async () => {
        if (!productImage || !influencerImage || !commercialStyle || !filmingStyle) {
            setError("Faltam informações para gerar o roteiro.");
            return;
        }
        setStep('generating');
        setError(null);
        try {
            const result = await generateScript(productImage, influencerImage, commercialStyle, filmingStyle);
            setGeneratedScript(result);
            setStep('results');
        } catch (e) {
            console.error(e);
            setError(e instanceof Error ? e.message : 'Ocorreu um erro desconhecido.');
            setStep('select_filming_style'); // Go back to the last step before generation
        }
    }, [productImage, influencerImage, commercialStyle, filmingStyle]);

    const renderContent = () => {
        switch (step) {
            case 'upload_product':
                return <ImageUploader onImageUpload={handleProductImageUpload} title="Passo 1: Envie a foto do PRODUTO" />;
            case 'confirm_product':
                return <ConfirmationDialog
                    imagePreview={productImagePreview!}
                    onConfirm={() => setStep('upload_influencer')}
                    onReject={() => { setProductImage(null); setProductImagePreview(null); setStep('upload_product'); }}
                    question="A foto do produto está correta?" />;
            case 'upload_influencer':
                return <ImageUploader onImageUpload={handleInfluencerImageUpload} title="Passo 2: Envie a foto da INFLUENCIADORA" />;
            case 'confirm_influencer':
                return <ConfirmationDialog
                    imagePreview={influencerImagePreview!}
                    onConfirm={() => setStep('select_commercial_style')}
                    onReject={() => { setInfluencerImage(null); setInfluencerImagePreview(null); setStep('upload_influencer'); }}
                    question="A foto da influenciadora está correta?" />;
            case 'select_commercial_style':
                return <OptionSelector<CommercialStyle>
                    title="Passo 3: Escolha o estilo do comercial"
                    options={['Profissional', 'Caseiro']}
                    onSelect={(style) => { setCommercialStyle(style); setStep('select_filming_style'); }} />;
            case 'select_filming_style':
                return <OptionSelector<FilmingStyle>
                    title="Passo 4: Escolha o estilo de filmagem"
                    options={['Selfie', 'Alguém filmando', 'Tripe', 'Selfie + Alguém filmando']}
                    onSelect={(style) => { setFilmingStyle(style); handleGeneration(); }}
                    isFinalStep={true}
                    selectedCommercialStyle={commercialStyle}
                    selectedFilmingStyle={filmingStyle}
                    onFinalSubmit={handleGeneration}
                     />;
            case 'results':
                return generatedScript ? <ResultsDisplay results={generatedScript} onReset={handleReset} /> : null;
            default:
                return null;
        }
    };

    return (
        <div className="min-h-screen bg-gray-900 text-white flex flex-col items-center p-4 sm:p-6 md:p-8">
            <header className="w-full max-w-5xl text-center mb-8">
                <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-600">
                    Gerador de Roteiro Viral para TikTok
                </h1>
                <p className="text-gray-400 mt-2 text-sm sm:text-base">Crie roteiros e prompts de vídeo com IA em segundos</p>
            </header>
            
            <main className="w-full max-w-5xl flex-grow flex flex-col items-center">
                 <StepIndicator currentStep={step} />
                 <div className="w-full bg-gray-800 border border-gray-700 rounded-2xl shadow-2xl p-6 sm:p-8 mt-6 flex-grow flex flex-col items-center justify-center">
                    {isLoading && <LoadingScreen />}
                    {!isLoading && renderContent()}
                    {error && <div className="mt-4 text-red-400 bg-red-900/50 p-3 rounded-lg">{error}</div>}
                 </div>
            </main>

            <footer className="w-full max-w-5xl text-center text-gray-500 text-xs mt-8">
                <p>&copy; {new Date().getFullYear()} ViralScript AI. All rights reserved.</p>
            </footer>
        </div>
    );
};

export default App;
