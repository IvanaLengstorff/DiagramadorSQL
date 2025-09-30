{{-- filepath: d:\Proyectos\Laravel\Software 1\1er Parcial\DiagramadorSQL\resources\views\livewire\auth\login.blade.php --}}
<div class="flex flex-col gap-6">
    <x-auth-header :title="__('Inicia sesión en Diagramador BD')" :description="__('Introduce tu correo electrónico y contraseña para acceder a tu cuenta')" />

    <!-- Estado de la sesión -->
    <x-auth-session-status class="text-center" :status="session('status')" />

    <form method="POST" wire:submit="login" class="flex flex-col gap-6">
        <!-- Dirección de correo -->
        <flux:input
            wire:model="email"
            :label="__('Correo electrónico')"
            type="email"
            required
            autofocus
            autocomplete="email"
            placeholder="usuario@ejemplo.com"
        />

        <!-- Contraseña -->
        <div class="relative">
            <flux:input
                wire:model="password"
                :label="__('Contraseña')"
                type="password"
                required
                autocomplete="current-password"
                :placeholder="__('Introduce tu contraseña')"
                viewable
            />

            {{-- @if (Route::has('password.request'))
                <flux:link class="absolute top-0 text-sm end-0" :href="route('password.request')" wire:navigate>
                    {{ __('¿Olvidaste tu contraseña?') }}
                </flux:link>
            @endif --}}
        </div>

        <!-- Recordarme -->
        {{-- <flux:checkbox wire:model="remember" :label="__('Mantener sesión activa')" /> --}}

        <div class="flex items-center justify-end">
            <flux:button variant="primary" type="submit" class="w-full">{{ __('Iniciar sesión') }}</flux:button>
        </div>
    </form>

    @if (Route::has('register'))
        <div class="space-x-1 text-sm text-center rtl:space-x-reverse text-zinc-600 dark:text-zinc-400">
            <span>{{ __('¿No tienes una cuenta?') }}</span>
            <flux:link :href="route('register')" wire:navigate>{{ __('Regístrate aquí') }}</flux:link>
        </div>
    @endif
</div>
