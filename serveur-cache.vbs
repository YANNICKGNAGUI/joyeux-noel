' Démarre le serveur d'envoi de la carte de Noël en arrière-plan (fenêtre invisible).
' Lancé automatiquement à l'ouverture de session Windows.
' Pour l'arrêter : Gestionnaire des tâches > php.exe > Fin de tâche.

Set sh = CreateObject("WScript.Shell")
sh.CurrentDirectory = "C:\Users\DELL\Desktop\joyeux noel"
sh.Run """C:\Users\DELL\AppData\Local\Microsoft\WinGet\Packages\PHP.PHP.8.3_Microsoft.Winget.Source_8wekyb3d8bbwe\php.exe"" -S 127.0.0.1:8081 -t ""C:\Users\DELL\Desktop\joyeux noel""", 0, False
